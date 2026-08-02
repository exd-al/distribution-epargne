import { type CoreApiClient } from 'twenty-client-sdk/core';

// Un prédicat de cloisonnement compare un champ de l'enregistrement à une valeur portée par
// le membre connecté, et ne sait pas traverser une relation. L'organigramme doit donc être
// projeté sur chaque ligne. Ce module ne fait que résoudre ce triplet et calculer l'écart:
// il n'écrit jamais, ce sont les déclencheurs et le cron qui décident d'écrire.

export type Perimetre = {
  codeAgence: string | null;
  matriculeConseiller: string | null;
  regionCommerciale: string | null;
};

export type CollaborateurPerimetre = {
  matricule?: string | null;
  codeAgence?: string | null;
  regionCommerciale?: string | null;
};

export type AgencePerimetre = {
  codeAgence?: string | null;
  regionCommerciale?: string | null;
};

// Une chaîne vide n'est pas un périmètre: côté serveur, un prédicat dont la valeur de
// comparaison est vide n'est pas rejeté, il est retiré. Vide et absent sont donc le même
// cas, et il vaut mieux le nommer null une fois pour toutes.
export const texteOuNull = (
  valeur: string | null | undefined,
): string | null => {
  if (typeof valeur !== 'string') {
    return null;
  }

  const nettoye = valeur.trim();

  return nettoye === '' ? null : nettoye;
};

// Le collaborateur porte déjà son code agence et sa région dénormalisés: l'agence ne sert
// qu'à compléter ce qui manque, notamment pour un enregistrement rattaché à une agence sans
// conseiller nommé.
export const combinerPerimetre = ({
  collaborateur,
  agence,
}: {
  collaborateur?: CollaborateurPerimetre | null;
  agence?: AgencePerimetre | null;
}): Perimetre => ({
  codeAgence:
    texteOuNull(collaborateur?.codeAgence) ?? texteOuNull(agence?.codeAgence),
  matriculeConseiller: texteOuNull(collaborateur?.matricule),
  regionCommerciale:
    texteOuNull(collaborateur?.regionCommerciale) ??
    texteOuNull(agence?.regionCommerciale),
});

export const PERIMETRE_VIDE: Perimetre = {
  codeAgence: null,
  matriculeConseiller: null,
  regionCommerciale: null,
};

// Ce qu'il faut écrire, ou rien. Deux règles, et rien d'autre:
//
//   - une cible entièrement vide veut dire que la relation n'est pas renseignée, donc qu'on
//     ne sait rien: un contrat CGP n'a pas de conseiller salarié. On n'écrase pas ce qui est
//     déjà posé sur la foi d'une absence d'information;
//   - hors de ce cas, la cible fait autorité champ par champ, y compris pour effacer. Un
//     matricule resté en place après une réaffectation laisserait l'ancien conseiller voir
//     la ligne, ce qui est exactement la fuite que la dénormalisation doit éviter.
//
// Le retour null est la condition d'arrêt des déclencheurs sur joker `objet.*`: sans lui,
// chaque écriture réémet un événement de mise à jour qui déclenche la même fonction, et la
// dénormalisation boucle sur elle-même.
export const ecartADenormaliser = <T extends Record<string, string | null>>({
  actuel,
  cible,
}: {
  actuel: Partial<Record<keyof T, string | null | undefined>>;
  cible: T;
}): Partial<T> | null => {
  if (Object.values(cible).every((valeur) => valeur === null)) {
    return null;
  }

  const ecart: Partial<T> = {};

  for (const cle of Object.keys(cible) as (keyof T)[]) {
    if (texteOuNull(actuel[cle]) !== cible[cle]) {
      ecart[cle] = cible[cle];
    }
  }

  return Object.keys(ecart).length === 0 ? null : ecart;
};

// Une seule lecture quand le collaborateur suffit à répondre; l'agence n'est interrogée que
// pour combler un trou. Sur un déclencheur, la relation est presque toujours renseignée des
// deux côtés, donc c'est le cas courant.
export const resoudrePerimetre = async ({
  client,
  collaborateurId,
  agenceId,
}: {
  client: CoreApiClient;
  collaborateurId?: string | null;
  agenceId?: string | null;
}): Promise<Perimetre> => {
  if (!collaborateurId && !agenceId) {
    return PERIMETRE_VIDE;
  }

  let collaborateur: CollaborateurPerimetre | null = null;

  if (collaborateurId) {
    const reponse = (await client.query({
      collaborateur: {
        __args: { filter: { id: { eq: collaborateurId } } },
        id: true,
        matricule: true,
        codeAgence: true,
        regionCommerciale: true,
      },
    } as never)) as { collaborateur?: CollaborateurPerimetre | null };

    collaborateur = reponse.collaborateur ?? null;
  }

  const perimetreCollaborateur = combinerPerimetre({ collaborateur });

  if (
    !agenceId ||
    (perimetreCollaborateur.codeAgence !== null &&
      perimetreCollaborateur.regionCommerciale !== null)
  ) {
    return perimetreCollaborateur;
  }

  const reponseAgence = (await client.query({
    agence: {
      __args: { filter: { id: { eq: agenceId } } },
      id: true,
      codeAgence: true,
      regionCommerciale: true,
    },
  } as never)) as { agence?: AgencePerimetre | null };

  return combinerPerimetre({
    collaborateur,
    agence: reponseAgence.agence ?? null,
  });
};
