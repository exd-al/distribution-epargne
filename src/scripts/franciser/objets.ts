// Vocabulaire métier: libellés des objets standard et de quelques champs de relation, que
// la traduction générique du serveur ne peut pas deviner.

import { metadataFetch } from '../twenty-metadata-client';
import { type Contexte, muter } from './contexte';
import { creerEssayer } from './rapport';
import { type ObjetFrancise, OBJETS } from './vocabulaire';

export type ObjetNode = {
  id: string;
  nameSingular: string;
  labelSingular: string;
  labelPlural: string;
};

type ChampNode = { id: string; name: string; label: string };

type PageChamps = {
  edges?: { node: ChampNode }[];
  pageInfo?: { hasNextPage: boolean; endCursor: string | null };
};

const MUTATION_OBJET = `mutation RenommerObjet($input: UpdateOneObjectInput!) {
  updateOneObject(input: $input) { id }
}`;

const MUTATION_CHAMP = `mutation RenommerChamp($input: UpdateOneFieldMetadataInput!) {
  updateOneField(input: $input) { id }
}`;

export const lireObjets = async (
  contexte: Contexte,
): Promise<ObjetNode[] | undefined> => {
  const reponse = await metadataFetch<{
    objects?: { edges?: { node: ObjetNode }[] };
  }>(
    contexte.urlMetadata,
    contexte.cleApi,
    '{ objects(paging:{first:200}) { edges { node { id nameSingular labelSingular labelPlural } } } }',
  );

  const edges = reponse?.objects?.edges;

  return Array.isArray(edges) ? edges.map(({ node }) => node) : undefined;
};

// Les objets standard portent plus de 200 champs une fois l'application installée: sans
// pagination, la recherche rate silencieusement les champs de fin de liste.
const lireChamps = async (
  contexte: Contexte,
  objetId: string,
): Promise<ChampNode[]> => {
  const champs: ChampNode[] = [];
  let apres: string | null = null;

  for (;;) {
    const pagination: string = apres
      ? `paging:{first:200, after:"${apres}"}`
      : 'paging:{first:200}';

    const reponse = await metadataFetch<{ object?: { fields?: PageChamps } }>(
      contexte.urlMetadata,
      contexte.cleApi,
      `{ object(id: "${objetId}") { fields(${pagination}) {
        edges { node { id name label } }
        pageInfo { hasNextPage endCursor }
      } } }`,
    );

    const page = reponse?.object?.fields;

    if (!Array.isArray(page?.edges)) {
      throw new Error('champs indisponibles ou de forme inattendue');
    }

    champs.push(...page.edges.map(({ node }) => node));

    if (!page.pageInfo?.hasNextPage) {
      return champs;
    }

    apres = page.pageInfo.endCursor;
  }
};

const franciserChamps = async (
  contexte: Contexte,
  objet: ObjetNode,
  libelles: Record<string, string> | undefined,
) => {
  if (!libelles) {
    return;
  }

  const essayer = creerEssayer(contexte.rapport, 'champs');

  const champs = await essayer(`lecture des champs de ${objet.nameSingular}`, () =>
    lireChamps(contexte, objet.id),
  );

  if (!champs) {
    return;
  }

  const champParNom = new Map(champs.map((champ) => [champ.name, champ]));

  for (const [nom, label] of Object.entries(libelles)) {
    const champ = champParNom.get(nom);

    if (!champ) {
      contexte.rapport.sansCible('champs', `${objet.nameSingular}.${nom}`);
      continue;
    }

    if (champ.label === label) {
      contexte.rapport.dejaAJour('champs');
      continue;
    }

    const applique = await muter(
      contexte,
      'champs',
      `${objet.nameSingular}.${nom}`,
      MUTATION_CHAMP,
      { input: { id: champ.id, update: { label } } },
    );

    if (applique) {
      contexte.rapport.appliquee(
        'champs',
        `${objet.nameSingular}.${nom} -> ${label}`,
      );
    }
  }
};

const franciserUnObjet = async (
  contexte: Contexte,
  objet: ObjetNode,
  francisation: ObjetFrancise,
) => {
  const aRenommer =
    (francisation.labelSingular !== undefined &&
      francisation.labelSingular !== objet.labelSingular) ||
    (francisation.labelPlural !== undefined &&
      francisation.labelPlural !== objet.labelPlural);

  if (!aRenommer) {
    contexte.rapport.dejaAJour('objets');

    return;
  }

  const applique = await muter(
    contexte,
    'objets',
    `objet ${objet.nameSingular}`,
    MUTATION_OBJET,
    {
      input: {
        id: objet.id,
        update: {
          labelSingular: francisation.labelSingular,
          labelPlural: francisation.labelPlural,
        },
      },
    },
  );

  if (applique) {
    contexte.rapport.appliquee(
      'objets',
      `${objet.nameSingular} -> ${francisation.labelPlural ?? francisation.labelSingular}`,
    );
  }
};

export const franciserObjets = async (contexte: Contexte) => {
  const essayer = creerEssayer(contexte.rapport, 'objets');

  const objets = await essayer('lecture des objets', () => lireObjets(contexte));

  if (!objets) {
    contexte.rapport.sauter(
      'objets',
      'objets indisponibles ou de forme inattendue',
    );
    contexte.rapport.sauter('champs', 'dépend de la lecture des objets');

    return;
  }

  const objetParNom = new Map(objets.map((objet) => [objet.nameSingular, objet]));

  for (const [nom, francisation] of Object.entries(OBJETS)) {
    const objet = objetParNom.get(nom);

    if (!objet) {
      contexte.rapport.sansCible('objets', nom);
      contexte.rapport.sansCible('champs', `${nom}.*`);
      continue;
    }

    if (francisation.labelSingular || francisation.labelPlural) {
      await franciserUnObjet(contexte, objet, francisation);
    }

    await franciserChamps(contexte, objet, francisation.fields);
  }
};
