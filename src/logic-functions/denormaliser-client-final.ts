import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_DENORMALISER_CLIENT } from 'src/constants/view-ids';

import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import {
  type Perimetre,
  ecartADenormaliser,
  resoudrePerimetre,
} from './utils/resoudre-perimetre';

type ClientRecord = {
  id: string;
  conseillerSalarieId?: string | null;
  agenceId?: string | null;
  codeAgence?: string | null;
  matriculeConseiller?: string | null;
  regionCommerciale?: string | null;
};

// Sans ces trois codes posés sur la ligne, le conseiller n'est pas cloisonné à son
// portefeuille: le prédicat qui compare `matriculeConseiller` au matricule du membre est
// retiré faute de valeur, et tout le fichier client devient visible. C'est de la mécanique
// de sécurité, pas un confort d'affichage.
export const handler = async (
  payload: EvenementEnregistrement<ClientRecord>,
): Promise<Record<string, unknown>> => {
  const clientFinal = payload.properties.after;

  if (!clientFinal?.id) {
    return {};
  }

  const api = new CoreApiClient();

  const cible = await resoudrePerimetre({
    client: api,
    collaborateurId: clientFinal.conseillerSalarieId,
    agenceId: clientFinal.agenceId,
  });

  const ecart = ecartADenormaliser<Perimetre>({ actuel: clientFinal, cible });

  // Le déclencheur écoute `clientFinal.*`: écrire alors que rien ne diverge réémettrait un
  // événement de mise à jour, qui rappellerait cette fonction, sans fin.
  if (!ecart) {
    return { clientFinalId: clientFinal.id, inchange: true };
  }

  await api.mutation({
    updateClientFinal: {
      __args: { id: clientFinal.id, data: ecart },
      id: true,
    },
  } as never);

  return { clientFinalId: clientFinal.id, ...ecart };
};

export default defineLogicFunction({
  universalIdentifier: FN_DENORMALISER_CLIENT,
  name: 'denormaliser-client-final',
  description:
    "Recopie sur le client le code agence, le matricule du conseiller et la région dont dépend son cloisonnement.",
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'clientFinal.*' },
});
