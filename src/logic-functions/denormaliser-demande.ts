import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_DENORMALISER_DEMANDE } from 'src/constants/view-ids';

import {
  type PerimetreContratCgp,
  lireCabinet,
  perimetreContratCgp,
} from './denormaliser-contrat';
import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import { ecartADenormaliser } from './utils/resoudre-perimetre';

type DemandeRecord = {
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
  payload: EvenementEnregistrement<DemandeRecord>,
): Promise<Record<string, unknown>> => {
  const demande = payload.properties.after;

  if (!demande?.id) {
    return {};
  }

  const api = new CoreApiClient();

  const ecart = ecartADenormaliser<PerimetreContratCgp>({
    actuel: demande,
    cible: perimetreContratCgp(
      demande.cabinetId ? await lireCabinet(api, demande.cabinetId) : null,
    ),
  });

  // Le déclencheur écoute le joker: réécrire à l'identique réémettrait l'événement de mise
  // à jour qui a amené ici, et la fonction tournerait en rond.
  if (!ecart) {
    return { id: demande.id, inchange: true };
  }

  await api.mutation({
    updateDemande: {
      __args: { id: demande.id, data: ecart },
      id: true,
    },
  } as never);

  return { id: demande.id, ...ecart };
};

export default defineLogicFunction({
  universalIdentifier: FN_DENORMALISER_DEMANDE,
  name: 'denormaliser-demande',
  description:
    "Recopie sur la demande la région, l'utilisateur partenaire et l'inspecteur portés par le cabinet.",
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'demande.*' },
});
