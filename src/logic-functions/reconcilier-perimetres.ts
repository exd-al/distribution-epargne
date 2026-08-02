import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_RECONCILIER_PERIMETRES } from 'src/constants/view-ids';

import {
  type CabinetPerimetre,
  type PerimetreContratCgp,
  perimetreContratCgp,
} from './denormaliser-contrat';
import { fetchAllRecords } from './utils/fetch-all-records';
import {
  type AgencePerimetre,
  type CollaborateurPerimetre,
  type Perimetre,
  combinerPerimetre,
  ecartADenormaliser,
} from './utils/resoudre-perimetre';

type Decompte = { examines: number; corriges: number };

type CollaborateurRecord = CollaborateurPerimetre & { id: string };
type AgenceRecord = AgencePerimetre & { id: string };
type CabinetRecord = CabinetPerimetre & { id: string };

type LigneCloisonnee = {
  id: string;
  conseillerSalarieId?: string | null;
  collaborateurId?: string | null;
  agenceId?: string | null;
  codeAgence?: string | null;
  matriculeConseiller?: string | null;
  regionCommerciale?: string | null;
};

type ContratRecord = LigneCloisonnee & {
  canalDistribution?: string | null;
  cabinetId?: string | null;
  inspecteurId?: string | null;
  partenaireUserId?: string | null;
};

const SELECTION_LIGNE = {
  id: true,
  conseillerSalarieId: true,
  agenceId: true,
  codeAgence: true,
  matriculeConseiller: true,
  regionCommerciale: true,
};

// Les déclencheurs ne voient que ce qui passe par eux. Un import en masse, une écriture
// directe par l'API ou une réaffectation d'agence en cascade laissent des lignes sans
// périmètre, et une ligne sans périmètre n'est pas invisible: elle est visible de tous,
// puisque le prédicat correspondant est retiré faute de valeur à comparer. Ce balayage
// nocturne est le filet de cette défaillance ouverte.
export const handler = async (): Promise<Record<string, unknown>> => {
  const client = new CoreApiClient();

  const collaborateurs = await fetchAllRecords<CollaborateurRecord>({
    client,
    collection: 'collaborateurs',
    selection: {
      id: true,
      matricule: true,
      codeAgence: true,
      regionCommerciale: true,
    },
  });

  const agences = await fetchAllRecords<AgenceRecord>({
    client,
    collection: 'agences',
    selection: { id: true, codeAgence: true, regionCommerciale: true },
  });

  const cabinets = await fetchAllRecords<CabinetRecord>({
    client,
    collection: 'companies',
    selection: {
      id: true,
      regionCommerciale: true,
      inspecteurRegionalId: true,
      partenaireUserId: true,
    },
  });

  const collaborateurParId = new Map(
    collaborateurs.map((collaborateur) => [collaborateur.id, collaborateur]),
  );
  const agenceParId = new Map(agences.map((agence) => [agence.id, agence]));
  const cabinetParId = new Map(
    cabinets.map((cabinet) => [cabinet.id, cabinet]),
  );

  // Le référentiel est chargé une fois puis résolu en mémoire: contrairement aux
  // déclencheurs, ce balayage traite tout le stock et une lecture par ligne serait
  // rédhibitoire. Les écritures, elles, restent unitaires et en série, comme les autres
  // crons; si le nombre de corrections devenait important à chaque passage, ce serait le
  // signe que les déclencheurs ne font pas leur travail plutôt qu'un problème de débit.
  const cibleLigne = (ligne: LigneCloisonnee): Perimetre =>
    combinerPerimetre({
      collaborateur: collaborateurParId.get(
        ligne.conseillerSalarieId ?? ligne.collaborateurId ?? '',
      ),
      agence: agenceParId.get(ligne.agenceId ?? ''),
    });

  const reconcilier = async ({
    collection,
    mutation,
    filter,
    selection,
  }: {
    collection: string;
    mutation: string;
    filter?: Record<string, unknown>;
    selection?: Record<string, unknown>;
  }): Promise<Decompte> => {
    const lignes = await fetchAllRecords<LigneCloisonnee>({
      client,
      collection,
      filter,
      selection: selection ?? SELECTION_LIGNE,
    });

    let corriges = 0;

    for (const ligne of lignes) {
      const ecart = ecartADenormaliser<Perimetre>({
        actuel: ligne,
        cible: cibleLigne(ligne),
      });

      if (!ecart) {
        continue;
      }

      await client.mutation({
        [mutation]: { __args: { id: ligne.id, data: ecart }, id: true },
      } as never);

      corriges += 1;
    }

    return { examines: lignes.length, corriges };
  };

  const clientsFinaux = await reconcilier({
    collection: 'clientsFinaux',
    mutation: 'updateClientFinal',
  });

  const entretiens = await reconcilier({
    collection: 'entretiens',
    mutation: 'updateEntretien',
    selection: {
      id: true,
      collaborateurId: true,
      agenceId: true,
      codeAgence: true,
      matriculeConseiller: true,
      regionCommerciale: true,
    },
  });

  const opportunites = await reconcilier({
    collection: 'opportunities',
    mutation: 'updateOpportunity',
    filter: { typePipeline: { eq: 'RESEAU_SALARIE' } },
  });

  const contrats = await reconcilierContrats({
    client,
    cibleLigne,
    cabinetParId,
  });

  return { clientsFinaux, entretiens, opportunites, contrats };
};

// Le contrat porte la production des deux réseaux: sa cible dépend du canal, ce qui le sort
// du balayage générique.
const reconcilierContrats = async ({
  client,
  cibleLigne,
  cabinetParId,
}: {
  client: CoreApiClient;
  cibleLigne: (ligne: LigneCloisonnee) => Perimetre;
  cabinetParId: Map<string, CabinetRecord>;
}): Promise<Decompte> => {
  const contrats = await fetchAllRecords<ContratRecord>({
    client,
    collection: 'contrats',
    selection: {
      ...SELECTION_LIGNE,
      canalDistribution: true,
      cabinetId: true,
      inspecteurId: true,
      partenaireUserId: true,
    },
  });

  let corriges = 0;

  for (const contrat of contrats) {
    const ecart =
      contrat.canalDistribution === 'SALARIE'
        ? ecartADenormaliser<Perimetre>({
            actuel: contrat,
            cible: cibleLigne(contrat),
          })
        : ecartADenormaliser<PerimetreContratCgp>({
            actuel: contrat,
            cible: perimetreContratCgp(cabinetParId.get(contrat.cabinetId ?? '')),
          });

    if (!ecart) {
      continue;
    }

    await client.mutation({
      updateContrat: { __args: { id: contrat.id, data: ecart }, id: true },
    } as never);

    corriges += 1;
  }

  return { examines: contrats.length, corriges };
};

export default defineLogicFunction({
  universalIdentifier: FN_RECONCILIER_PERIMETRES,
  name: 'reconcilier-perimetres',
  description:
    "Recalcule chaque nuit le périmètre dénormalisé des clients, entretiens, opportunités salariées et contrats, et corrige les écarts laissés par les imports et les écritures directes.",
  timeoutSeconds: 250,
  handler,
  cronTriggerSettings: { pattern: '0 3 * * *' },
});
