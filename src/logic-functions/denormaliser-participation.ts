import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_DENORMALISER_PARTICIPATION } from 'src/constants/view-ids';

import { lireCabinet } from './denormaliser-contrat';
import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import { ecartADenormaliser, texteOuNull } from './utils/resoudre-perimetre';

type Enregistrement = {
  id: string;
  cabinetId?: string | null;
  partenaireUserId?: string | null;
};

// Seul l'utilisateur partenaire est recopié ici: cet objet n'existe que rattaché à un
// cabinet, et c'est le seul axe sur lequel il doit être cloisonné.
export const handler = async (
  payload: EvenementEnregistrement<Enregistrement>,
): Promise<Record<string, unknown>> => {
  const enregistrement = payload.properties.after;

  if (!enregistrement?.id) {
    return {};
  }

  const api = new CoreApiClient();
  const cabinet = enregistrement.cabinetId
    ? await lireCabinet(api, enregistrement.cabinetId)
    : null;

  const ecart = ecartADenormaliser({
    actuel: enregistrement,
    cible: { partenaireUserId: texteOuNull(cabinet?.partenaireUserId) },
  });

  if (!ecart) {
    return { id: enregistrement.id, inchange: true };
  }

  await api.mutation({
    updateParticipationCampagne: {
      __args: { id: enregistrement.id, data: ecart },
      id: true,
    },
  } as never);

  return { id: enregistrement.id, ...ecart };
};

export default defineLogicFunction({
  universalIdentifier: FN_DENORMALISER_PARTICIPATION,
  name: 'denormaliser-participation',
  description:
    "Recopie sur l'enregistrement l'utilisateur partenaire porté par le cabinet.",
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'participationCampagne.*' },
});
