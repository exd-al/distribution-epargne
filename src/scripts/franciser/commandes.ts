// Actions du menu de commandes. C'est l'étape la plus fragile face à une montée de
// version: la jointure se fait sur le libellé anglais faute de clé stable exposée par
// CommandMenuItem (`universalIdentifier` est null sur les entrées standard, et
// `engineComponentKey` n'est pas discriminant). Un renommage amont casse donc la jointure
// en silence, d'où le comptage des deux sens.

import { type Contexte, interrogerAvecRepli, muter } from './contexte';
import { creerEssayer } from './rapport';
import { COMMANDES, LIBELLES_TRADUITS } from './vocabulaire';

type CommandeNode = {
  id: string;
  label: string;
  shortLabel: string | null;
  engineComponentKey?: string | null;
};

type ReponseCommandes = { commandMenuItems?: CommandeNode[] };

const MUTATION_COMMANDE = `mutation RenommerCommande($input: UpdateCommandMenuItemInput!) {
  updateCommandMenuItem(input: $input) { id }
}`;

export const franciserCommandes = async (contexte: Contexte) => {
  const essayer = creerEssayer(contexte.rapport, 'commandes');

  const reponse = await essayer('lecture des actions', () =>
    interrogerAvecRepli<ReponseCommandes>(contexte.urlMetadata, contexte.cleApi, [
      { query: '{ commandMenuItems { id label shortLabel engineComponentKey } }' },
      { query: '{ commandMenuItems { id label shortLabel } }' },
    ]),
  );

  if (!Array.isArray(reponse?.commandMenuItems)) {
    contexte.rapport.sauter(
      'commandes',
      'commandMenuItems indisponible ou de forme inattendue',
    );

    return;
  }

  const libellesVus = new Set<string>();
  let mutationsTentees = 0;

  for (const commande of reponse.commandMenuItems) {
    libellesVus.add(commande.label);

    const traduction = COMMANDES[commande.label];

    if (!traduction) {
      // Un second passage relit des libellés déjà francisés: ce ne sont pas des nouveautés.
      if (LIBELLES_TRADUITS.has(commande.label)) {
        contexte.rapport.dejaAJour('commandes');
        continue;
      }

      contexte.rapport.inconnueServeur(
        'commandes',
        `"${commande.label}" (${commande.engineComponentKey ?? 'clé de composant inconnue'})`,
      );
      continue;
    }

    const applique = await muter(
      contexte,
      'commandes',
      `action "${commande.label}"`,
      MUTATION_COMMANDE,
      {
        input: {
          id: commande.id,
          label: traduction.label,
          ...(traduction.shortLabel ? { shortLabel: traduction.shortLabel } : {}),
        },
      },
    );
    mutationsTentees += 1;

    if (applique) {
      contexte.rapport.appliquee(
        'commandes',
        `action "${commande.label}" -> "${traduction.label}"`,
      );
      continue;
    }

    // Un échec dès la première tentative signe une mutation disparue ou de signature
    // changée: inutile de la rejouer sur la centaine d'actions du workspace.
    if (mutationsTentees === 1) {
      contexte.rapport.sauter(
        'commandes',
        'updateCommandMenuItem indisponible ou de signature inattendue',
      );

      return;
    }
  }

  for (const [source, traduction] of Object.entries(COMMANDES)) {
    if (!libellesVus.has(source) && !libellesVus.has(traduction.label)) {
      contexte.rapport.sansCible('commandes', `"${source}"`);
    }
  }
};
