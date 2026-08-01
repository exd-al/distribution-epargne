import { CoreApiClient } from 'twenty-client-sdk/core';
import {
  type DatabaseEventPayload,
  type ObjectRecordCreateEvent,
  defineLogicFunction,
} from 'twenty-sdk/define';

type VisiteRecord = {
  id: string;
  cabinetId?: string | null;
  dateVisite?: string | null;
};

// Une visite saisie vaut contact: on remonte la date sur le cabinet pour que la vue
// "Cabinets à relancer" et le recalcul du statut d'activité restent justes sans
// double saisie.
export const handler = async (
  payload: DatabaseEventPayload<ObjectRecordCreateEvent<VisiteRecord>>,
): Promise<Record<string, unknown>> => {
  const visite = payload.properties.after;

  if (!visite?.cabinetId) {
    return {};
  }

  const dateVisite = (visite.dateVisite ?? new Date().toISOString()).slice(0, 10);
  const client = new CoreApiClient();

  const cabinetResponse = (await client.query({
    company: {
      __args: { filter: { id: { eq: visite.cabinetId } } },
      id: true,
      dateDernierContact: true,
    },
  } as never)) as { company?: { dateDernierContact?: string | null } | null };

  // La saisie d'un compte rendu ancien ne doit pas faire reculer la date de dernier
  // contact: elle alimente la détection des cabinets dormants.
  const dateActuelle = cabinetResponse.company?.dateDernierContact?.slice(0, 10);

  if (dateActuelle && dateActuelle >= dateVisite) {
    return { cabinetId: visite.cabinetId, inchange: true };
  }

  await client.mutation({
    updateCompany: {
      __args: {
        id: visite.cabinetId,
        data: { dateDernierContact: dateVisite },
      },
      id: true,
    },
  } as never);

  return { cabinetId: visite.cabinetId, dateDernierContact: dateVisite };
};

export default defineLogicFunction({
  universalIdentifier: 'ca1acf06-0001-4000-8000-000000000000',
  name: 'on-visite-created',
  description:
    "Met à jour la date de dernier contact du cabinet à chaque visite enregistrée.",
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'visite.created' },
});
