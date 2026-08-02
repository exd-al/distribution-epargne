import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_DENORMALISER_OPPORTUNITE } from 'src/constants/view-ids';

import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import {
  type Perimetre,
  ecartADenormaliser,
  resoudrePerimetre,
} from './utils/resoudre-perimetre';

type OpportuniteRecord = {
  id: string;
  typePipeline?: string | null;
  conseillerSalarieId?: string | null;
  agenceId?: string | null;
  codeAgence?: string | null;
  matriculeConseiller?: string | null;
  regionCommerciale?: string | null;
};

// L'objet standard `opportunity` porte les deux pipelines. Celui du réseau CGP se cloisonne
// par relation vers l'inspecteur ou le partenaire, pas par codes d'organigramme: y poser un
// code agence n'aurait aucun sens et ferait du bruit dans les vues.
export const handler = async (
  payload: EvenementEnregistrement<OpportuniteRecord>,
): Promise<Record<string, unknown>> => {
  const opportunite = payload.properties.after;

  if (!opportunite?.id || opportunite.typePipeline !== 'RESEAU_SALARIE') {
    return {};
  }

  const api = new CoreApiClient();

  const cible = await resoudrePerimetre({
    client: api,
    collaborateurId: opportunite.conseillerSalarieId,
    agenceId: opportunite.agenceId,
  });

  const ecart = ecartADenormaliser<Perimetre>({ actuel: opportunite, cible });

  // Le déclencheur écoute `opportunity.*`: seule la divergence autorise l'écriture, faute de
  // quoi la mise à jour se redéclenche elle-même indéfiniment.
  if (!ecart) {
    return { opportuniteId: opportunite.id, inchange: true };
  }

  await api.mutation({
    updateOpportunity: {
      __args: { id: opportunite.id, data: ecart },
      id: true,
    },
  } as never);

  return { opportuniteId: opportunite.id, ...ecart };
};

export default defineLogicFunction({
  universalIdentifier: FN_DENORMALISER_OPPORTUNITE,
  name: 'denormaliser-opportunite',
  description:
    "Recopie le périmètre sur les opportunités du pipeline salarié, les seules cloisonnées par codes d'organigramme.",
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'opportunity.*' },
});
