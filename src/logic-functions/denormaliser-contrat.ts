import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_DENORMALISER_CONTRAT } from 'src/constants/view-ids';

import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import {
  type Perimetre,
  ecartADenormaliser,
  resoudrePerimetre,
  texteOuNull,
} from './utils/resoudre-perimetre';

type ContratRecord = {
  id: string;
  canalDistribution?: string | null;
  conseillerSalarieId?: string | null;
  agenceId?: string | null;
  cabinetId?: string | null;
  codeAgence?: string | null;
  matriculeConseiller?: string | null;
  regionCommerciale?: string | null;
  inspecteurId?: string | null;
  partenaireUserId?: string | null;
};

export type CabinetPerimetre = {
  regionCommerciale?: string | null;
  inspecteurRegionalId?: string | null;
  partenaireUserId?: string | null;
};

export type PerimetreContratCgp = {
  regionCommerciale: string | null;
  inspecteurId: string | null;
  partenaireUserId: string | null;
};

// Un contrat CGP n'a ni agence ni matricule: il se cloisonne par la région du cabinet et par
// les deux relations nominatives que le cabinet porte déjà, comme le fait l'ingestion des
// encours. Le même objet servant les deux réseaux, la cible dépend du canal.
export const perimetreContratCgp = (
  cabinet?: CabinetPerimetre | null,
): PerimetreContratCgp => ({
  regionCommerciale: texteOuNull(cabinet?.regionCommerciale),
  inspecteurId: texteOuNull(cabinet?.inspecteurRegionalId),
  partenaireUserId: texteOuNull(cabinet?.partenaireUserId),
});

// Exporté: les quatre objets du self-service CGP se cloisonnent exactement comme un
// contrat CGP, par le triplet que le cabinet porte déjà.
export const lireCabinet = async (
  api: CoreApiClient,
  cabinetId: string,
): Promise<CabinetPerimetre | null> => {
  const reponse = (await api.query({
    company: {
      __args: { filter: { id: { eq: cabinetId } } },
      id: true,
      regionCommerciale: true,
      inspecteurRegionalId: true,
      partenaireUserId: true,
    },
  } as never)) as { company?: CabinetPerimetre | null };

  return reponse.company ?? null;
};

export const handler = async (
  payload: EvenementEnregistrement<ContratRecord>,
): Promise<Record<string, unknown>> => {
  const contrat = payload.properties.after;

  if (!contrat?.id) {
    return {};
  }

  const api = new CoreApiClient();

  const ecart =
    contrat.canalDistribution === 'SALARIE'
      ? ecartADenormaliser<Perimetre>({
          actuel: contrat,
          cible: await resoudrePerimetre({
            client: api,
            collaborateurId: contrat.conseillerSalarieId,
            agenceId: contrat.agenceId,
          }),
        })
      : ecartADenormaliser<PerimetreContratCgp>({
          actuel: contrat,
          cible: perimetreContratCgp(
            contrat.cabinetId ? await lireCabinet(api, contrat.cabinetId) : null,
          ),
        });

  // Le déclencheur écoute `contrat.*`: réécrire à l'identique relancerait l'événement de
  // mise à jour qui a amené ici, et la fonction tournerait en rond.
  if (!ecart) {
    return { contratId: contrat.id, inchange: true };
  }

  await api.mutation({
    updateContrat: {
      __args: { id: contrat.id, data: ecart },
      id: true,
    },
  } as never);

  return { contratId: contrat.id, ...ecart };
};

export default defineLogicFunction({
  universalIdentifier: FN_DENORMALISER_CONTRAT,
  name: 'denormaliser-contrat',
  description:
    'Recopie sur le contrat le périmètre du conseiller salarié ou, pour un contrat CGP, celui du cabinet apporteur.',
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'contrat.*' },
});
