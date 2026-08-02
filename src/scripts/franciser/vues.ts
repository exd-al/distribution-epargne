// Vues standard. Seule la vue d'index (`key: 'INDEX'`) est concernée: son nom suit le
// gabarit anglais "All {objectLabelPlural}", que le serveur ne traduit pas.

import { metadataFetch } from '../twenty-metadata-client';
import { type Contexte, muter } from './contexte';
import { creerEssayer } from './rapport';
import { lireObjets } from './objets';
import { OBJETS, PREFIXE_VUE_ANGLAISE } from './vocabulaire';

type VueNode = {
  id: string;
  name: string;
  key: string | null;
  objectMetadataId: string;
};

const MUTATION_VUE = `mutation RenommerVue($id: String!, $input: UpdateViewInput!) {
  updateView(id: $id, input: $input) { id }
}`;

export const franciserVues = async (contexte: Contexte) => {
  const essayer = creerEssayer(contexte.rapport, 'vues');

  const objets = await essayer('lecture des objets', () => lireObjets(contexte));

  if (!objets) {
    contexte.rapport.sauter('vues', 'objets indisponibles, impossible de rattacher les vues');

    return;
  }

  const reponse = await essayer('lecture des vues', () =>
    metadataFetch<{ getViews?: VueNode[] }>(
      contexte.urlMetadata,
      contexte.cleApi,
      '{ getViews { id name key objectMetadataId } }',
    ),
  );

  if (!Array.isArray(reponse?.getViews)) {
    contexte.rapport.sauter('vues', 'getViews indisponible ou de forme inattendue');

    return;
  }

  const nomParObjetId = new Map(
    objets.map((objet) => [objet.id, objet.nameSingular]),
  );
  const objetsTraites = new Set<string>();

  for (const vue of reponse.getViews) {
    if (vue.key !== 'INDEX') {
      continue;
    }

    const nomObjet = nomParObjetId.get(vue.objectMetadataId);
    const attendu =
      nomObjet === undefined ? undefined : OBJETS[nomObjet]?.vue;

    if (nomObjet === undefined || attendu === undefined) {
      // Une vue d'index restée sur le gabarit anglais est une vue que la table ne couvre
      // pas: c'est le signal qu'un objet standard est apparu ou a été renommé en amont.
      if (PREFIXE_VUE_ANGLAISE.test(vue.name)) {
        contexte.rapport.inconnueServeur(
          'vues',
          `"${vue.name}" (objet ${nomObjet ?? vue.objectMetadataId})`,
        );
      }

      continue;
    }

    objetsTraites.add(nomObjet);

    if (vue.name === attendu) {
      contexte.rapport.dejaAJour('vues');
      continue;
    }

    const applique = await muter(
      contexte,
      'vues',
      `vue d'index de ${nomObjet}`,
      MUTATION_VUE,
      { id: vue.id, input: { id: vue.id, name: attendu } },
    );

    if (applique) {
      contexte.rapport.appliquee('vues', `vue ${nomObjet} -> ${attendu}`);
    }
  }

  for (const [nom, francisation] of Object.entries(OBJETS)) {
    if (francisation.vue && !objetsTraites.has(nom)) {
      contexte.rapport.sansCible('vues', `vue d'index de ${nom}`);
    }
  }
};
