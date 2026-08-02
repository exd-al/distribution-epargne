import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_SYNC_COLLABORATEUR } from 'src/constants/view-ids';
import { REGIONS } from 'src/constants/universal-identifiers';

import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import { texteOuNull } from './utils/resoudre-perimetre';

type CollaborateurRecord = {
  id: string;
  utilisateurId?: string | null;
  matricule?: string | null;
  codeAgence?: string | null;
  regionCommerciale?: string | null;
};

export type ProjectionMembre = {
  matriculeCollaborateur: string | null;
  codeAgence: string | null;
  perimetreRegions: string[] | null;
};

type MembreRecord = {
  matriculeCollaborateur?: string | null;
  codeAgence?: string | null;
  perimetreRegions?: string[] | null;
};

const VALEURS_REGIONS = new Set<string>(REGIONS.map((region) => region.value));

// `perimetreRegions` est un MULTI_SELECT: une valeur absente des options du champ ciblé ne
// fait pas échouer le prédicat, elle le fait retirer, et le porteur voit alors tout le
// workspace. On ne projette donc qu'une région reconnue.
export const projectionMembre = (
  collaborateur: CollaborateurRecord,
): ProjectionMembre => {
  const region = texteOuNull(collaborateur.regionCommerciale);

  return {
    matriculeCollaborateur: texteOuNull(collaborateur.matricule),
    codeAgence: texteOuNull(collaborateur.codeAgence),
    perimetreRegions:
      region && VALEURS_REGIONS.has(region) ? [region] : null,
  };
};

// Cette projection n'aligne que ce qu'elle sait, elle n'efface jamais. Le sens de la
// défaillance n'est pas le même que sur un enregistrement: un code périmé sur une ligne la
// montre au mauvais collègue, alors qu'un périmètre vidé côté membre ouvre tout le
// workspace. Dans le doute, on laisse en place ce qui restreint.
export const ecartMembre = ({
  actuel,
  cible,
}: {
  actuel: MembreRecord;
  cible: ProjectionMembre;
}): Partial<ProjectionMembre> | null => {
  const ecart: Partial<ProjectionMembre> = {};

  if (
    cible.matriculeCollaborateur !== null &&
    texteOuNull(actuel.matriculeCollaborateur) !== cible.matriculeCollaborateur
  ) {
    ecart.matriculeCollaborateur = cible.matriculeCollaborateur;
  }

  if (
    cible.codeAgence !== null &&
    texteOuNull(actuel.codeAgence) !== cible.codeAgence
  ) {
    ecart.codeAgence = cible.codeAgence;
  }

  if (
    cible.perimetreRegions !== null &&
    [...(actuel.perimetreRegions ?? [])].sort().join('|') !==
      [...cible.perimetreRegions].sort().join('|')
  ) {
    ecart.perimetreRegions = cible.perimetreRegions;
  }

  return Object.keys(ecart).length === 0 ? null : ecart;
};

// La fiche collaborateur est la source de vérité de l'organigramme; le membre du workspace
// n'en est que la projection, celle que les prédicats de cloisonnement interrogent au moment
// de la requête. Une mutation d'agence saisie sur la fiche doit donc arriver jusqu'au membre,
// sinon l'intéressé continue de voir son ancienne agence.
export const handler = async (
  payload: EvenementEnregistrement<CollaborateurRecord>,
): Promise<Record<string, unknown>> => {
  const collaborateur = payload.properties.after;

  if (!collaborateur?.id || !collaborateur.utilisateurId) {
    return {};
  }

  const api = new CoreApiClient();

  const reponse = (await api.query({
    workspaceMember: {
      __args: { filter: { id: { eq: collaborateur.utilisateurId } } },
      id: true,
      matriculeCollaborateur: true,
      codeAgence: true,
      perimetreRegions: true,
    },
  } as never)) as { workspaceMember?: MembreRecord | null };

  const ecart = ecartMembre({
    actuel: reponse.workspaceMember ?? {},
    cible: projectionMembre(collaborateur),
  });

  if (!ecart) {
    return { utilisateurId: collaborateur.utilisateurId, inchange: true };
  }

  await api.mutation({
    updateWorkspaceMember: {
      __args: { id: collaborateur.utilisateurId, data: ecart },
      id: true,
    },
  } as never);

  return { utilisateurId: collaborateur.utilisateurId, ...ecart };
};

export default defineLogicFunction({
  universalIdentifier: FN_SYNC_COLLABORATEUR,
  name: 'sync-collaborateur-utilisateur',
  description:
    "Projette le matricule, le code agence et la région de la fiche collaborateur sur le membre du workspace dont dépend son cloisonnement.",
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'collaborateur.*' },
});
