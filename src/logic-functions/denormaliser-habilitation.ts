import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_DENORMALISER_HABILITATION } from 'src/constants/view-ids';

import {
  type PerimetreContratCgp,
  lireCabinet,
  perimetreContratCgp,
} from './denormaliser-contrat';
import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import { ecartADenormaliser } from './utils/resoudre-perimetre';

type HabilitationRecord = {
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
  payload: EvenementEnregistrement<HabilitationRecord>,
): Promise<Record<string, unknown>> => {
  const habilitation = payload.properties.after;

  if (!habilitation?.id) {
    return {};
  }

  const api = new CoreApiClient();

  const ecart = ecartADenormaliser<PerimetreContratCgp>({
    actuel: habilitation,
    cible: perimetreContratCgp(
      habilitation.cabinetId ? await lireCabinet(api, habilitation.cabinetId) : null,
    ),
  });

  // Le déclencheur écoute le joker: réécrire à l'identique réémettrait l'événement de mise
  // à jour qui a amené ici, et la fonction tournerait en rond.
  if (!ecart) {
    return { id: habilitation.id, inchange: true };
  }

  await api.mutation({
    updateHabilitation: {
      __args: { id: habilitation.id, data: ecart },
      id: true,
    },
  } as never);

  return { id: habilitation.id, ...ecart };
};

export default defineLogicFunction({
  universalIdentifier: FN_DENORMALISER_HABILITATION,
  name: 'denormaliser-habilitation',
  description:
    "Recopie sur l'habilitation la région, l'utilisateur partenaire et l'inspecteur portés par le cabinet.",
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'habilitation.*' },
});
