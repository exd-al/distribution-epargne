import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_DENORMALISER_SOLLICITATION } from 'src/constants/view-ids';

import {
  type PerimetreContratCgp,
  lireCabinet,
  perimetreContratCgp,
} from './denormaliser-contrat';
import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import { ecartADenormaliser } from './utils/resoudre-perimetre';

type SollicitationRecord = {
  id: string;
  cabinetId?: string | null;
  regionCommerciale?: string | null;
  inspecteurId?: string | null;
  partenaireUserId?: string | null;
};

// Sans ce triplet recopié sur la ligne, aucun prédicat ne ramène un partenaire à ses
// propres enregistrements: un prédicat compare un champ de la ligne à une valeur portée par
// le membre connecté et ne traverse pas la relation cabinet.
export const handler = async (
  payload: EvenementEnregistrement<SollicitationRecord>,
): Promise<Record<string, unknown>> => {
  const sollicitation = payload.properties.after;

  if (!sollicitation?.id) {
    return {};
  }

  const api = new CoreApiClient();

  const ecart = ecartADenormaliser<PerimetreContratCgp>({
    actuel: sollicitation,
    cible: perimetreContratCgp(
      sollicitation.cabinetId ? await lireCabinet(api, sollicitation.cabinetId) : null,
    ),
  });

  // Le déclencheur écoute le joker: réécrire à l'identique réémettrait l'événement de mise
  // à jour qui a amené ici, et la fonction tournerait en rond.
  if (!ecart) {
    return { id: sollicitation.id, inchange: true };
  }

  await api.mutation({
    updateSollicitation: {
      __args: { id: sollicitation.id, data: ecart },
      id: true,
    },
  } as never);

  return { id: sollicitation.id, ...ecart };
};

export default defineLogicFunction({
  universalIdentifier: FN_DENORMALISER_SOLLICITATION,
  name: 'denormaliser-sollicitation',
  description:
    "Recopie sur la sollicitation la région, l'utilisateur partenaire et l'inspecteur portés par le cabinet.",
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'sollicitation.*' },
});
