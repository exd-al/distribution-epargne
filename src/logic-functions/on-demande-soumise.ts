import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_ON_DEMANDE_SOUMISE } from 'src/constants/view-ids';

import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import { fetchAllRecords } from './utils/fetch-all-records';

type DemandeRecord = {
  id: string;
  statut?: string | null;
  regionCommerciale?: string | null;
  inspecteurId?: string | null;
};

type MembreRecord = {
  id: string;
  perimetreRegions?: string[] | null;
};

// Un seul inspecteur couvre la région, ou personne ne l'instruit tout de suite. Choisir au
// hasard entre deux périmètres qui se recouvrent produirait une affectation fausse mais
// crédible, qu'aucune vue ne distingue d'une affectation voulue.
export const inspecteurDeLaRegion = (
  membres: readonly MembreRecord[],
  region: string | null | undefined,
): string | null => {
  if (!region) {
    return null;
  }

  const candidats = membres.filter((membre) =>
    (membre.perimetreRegions ?? []).includes(region),
  );

  return candidats.length === 1 ? candidats[0].id : null;
};

export const handler = async (
  payload: EvenementEnregistrement<DemandeRecord>,
): Promise<Record<string, unknown>> => {
  const demande = payload.properties.after;

  if (!demande?.id || demande.inspecteurId) {
    return {};
  }

  const client = new CoreApiClient();

  const membres = await fetchAllRecords<MembreRecord>({
    client,
    collection: 'workspaceMembers',
    selection: { id: true, perimetreRegions: true },
  });

  const inspecteurId = inspecteurDeLaRegion(membres, demande.regionCommerciale);

  if (!inspecteurId) {
    return { demandeId: demande.id, nonAffectee: true };
  }

  await client.mutation({
    updateDemande: {
      __args: {
        id: demande.id,
        data: { inspecteurId, statut: 'EN_INSTRUCTION' },
      },
      id: true,
    },
  } as never);

  return { demandeId: demande.id, inspecteurId, statut: 'EN_INSTRUCTION' };
};

export default defineLogicFunction({
  universalIdentifier: FN_ON_DEMANDE_SOUMISE,
  name: 'on-demande-soumise',
  description:
    "Affecte la demande à l'inspecteur de sa région lorsqu'il est identifiable sans ambiguïté, et la passe en instruction.",
  timeoutSeconds: 60,
  handler,
  databaseEventTriggerSettings: { eventName: 'demande.created' },
});
