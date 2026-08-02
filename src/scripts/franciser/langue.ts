// Langue de l'interface. C'est un réglage par utilisateur, à rejouer après chaque ajout de
// membre au workspace.

import { type Contexte, interrogerAvecRepli, muter } from './contexte';
import { creerEssayer } from './rapport';
import { LOCALE } from './vocabulaire';

type MembreNode = { id: string; locale?: string | null };

type ReponseMembres = {
  workspaceMembers?: { edges?: { node: MembreNode }[]; totalCount?: number };
};

const TAILLE_PAGE = 200;

const MUTATION_LANGUE = `mutation Langue($input: UpdateWorkspaceMemberSettingsInput!) {
  updateWorkspaceMemberSettings(input: $input)
}`;

export const franciserLangue = async (contexte: Contexte) => {
  const essayer = creerEssayer(contexte.rapport, 'langue');

  // Sans le champ `locale`, impossible de savoir si un membre est déjà à jour: on applique
  // alors systématiquement plutôt que de sauter l'étape.
  const reponse = await essayer('lecture des membres', () =>
    interrogerAvecRepli<ReponseMembres>(contexte.urlGraphql, contexte.cleApi, [
      {
        query: `{ workspaceMembers(first: ${TAILLE_PAGE}) { edges { node { id locale } } totalCount } }`,
      },
      {
        query: `{ workspaceMembers(first: ${TAILLE_PAGE}) { edges { node { id locale } } } }`,
      },
      {
        query: `{ workspaceMembers(first: ${TAILLE_PAGE}) { edges { node { id } } } }`,
      },
    ]),
  );

  const edges = reponse?.workspaceMembers?.edges;

  if (!Array.isArray(edges)) {
    contexte.rapport.sauter(
      'langue',
      'workspaceMembers indisponible ou de forme inattendue',
    );

    return;
  }

  // Une seule page est lue, comme avant: régler la locale coûte une requête par membre et
  // un workspace de démonstration en compte plusieurs milliers. Le reliquat doit rester
  // visible, sinon des membres gardent une interface anglaise sans que rien ne le dise.
  const total = reponse.workspaceMembers?.totalCount;

  if (typeof total === 'number' && total > edges.length) {
    contexte.rapport.echec(
      'langue',
      'lecture des membres',
      new Error(
        `${edges.length} membre(s) traité(s) sur ${total}: les suivants gardent leur langue actuelle`,
      ),
    );
  }

  let mutationsTentees = 0;

  for (const { node } of edges) {
    if (node.locale === LOCALE) {
      contexte.rapport.dejaAJour('langue');
      continue;
    }

    const applique = await muter(
      contexte,
      'langue',
      `langue du membre ${node.id}`,
      MUTATION_LANGUE,
      { input: { workspaceMemberId: node.id, update: { locale: LOCALE } } },
    );
    mutationsTentees += 1;

    if (applique) {
      contexte.rapport.appliquee('langue', `membre ${node.id} -> ${LOCALE}`);
      continue;
    }

    // Un échec dès la première tentative signe une mutation disparue ou de signature
    // changée: inutile de la rejouer pour chaque membre du workspace.
    if (mutationsTentees === 1) {
      contexte.rapport.sauter(
        'langue',
        'updateWorkspaceMemberSettings indisponible ou de signature inattendue',
      );

      return;
    }
  }
};
