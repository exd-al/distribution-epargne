import { CoreApiClient } from 'twenty-client-sdk/core';
import {
  type DatabaseEventPayload,
  type ObjectRecordUpdateEvent,
  defineLogicFunction,
} from 'twenty-sdk/define';

import { FN_ON_DEMANDE_VALIDEE } from 'src/constants/view-ids';

import { normaliserNumeroOrias } from './utils/reference-publique';

type DemandeRecord = {
  id: string;
  reference?: string | null;
  typeDemande?: string | null;
  statut?: string | null;
  raisonSociale?: string | null;
  numeroOrias?: string | null;
  regionCommerciale?: string | null;
  gammesDemandees?: string[] | null;
  dateDecision?: string | null;
  cabinetId?: string | null;
  partenaireUserId?: string | null;
  conventionIssueId?: string | null;
  habilitationIssueId?: string | null;
};

export type SuiteAValidation = 'CONVENTION' | 'HABILITATION' | 'AUCUNE';

// La fonction est rejouable: un même passage en VALIDEE, une correction faite après coup ou
// une reprise de flux repassent ici. La relation déjà renseignée est la seule preuve que le
// travail a été fait, et elle suffit à ne pas le refaire.
export const suiteAValidation = (demande: {
  typeDemande?: string | null;
  conventionIssueId?: string | null;
  habilitationIssueId?: string | null;
}): SuiteAValidation => {
  if (demande.typeDemande === 'AGREMENT' || demande.typeDemande === 'CONVENTION') {
    return demande.conventionIssueId ? 'AUCUNE' : 'CONVENTION';
  }

  if (demande.typeDemande === 'HABILITATION_PRODUIT') {
    return demande.habilitationIssueId ? 'AUCUNE' : 'HABILITATION';
  }

  return 'AUCUNE';
};

const chercherCabinetParOrias = async (
  client: CoreApiClient,
  numeroOrias: string,
): Promise<string | null> => {
  const reponse = (await client.query({
    companies: {
      __args: { filter: { numeroOrias: { eq: numeroOrias } }, first: 1 },
      edges: { node: { id: true } },
    },
  } as never)) as { companies?: { edges?: { node: { id: string } }[] } };

  return reponse.companies?.edges?.[0]?.node?.id ?? null;
};

// La fiche cabinet naît ici et nulle part ailleurs: c'est la validation par un inspecteur
// qui fait entrer un distributeur dans le référentiel, pas le dépôt d'un formulaire.
const resoudreCabinet = async (
  client: CoreApiClient,
  demande: DemandeRecord,
): Promise<string | null> => {
  if (demande.cabinetId) {
    return demande.cabinetId;
  }

  const numeroOrias = normaliserNumeroOrias(demande.numeroOrias);

  if (numeroOrias) {
    const existant = await chercherCabinetParOrias(client, numeroOrias);

    if (existant) {
      return existant;
    }
  }

  if (!demande.raisonSociale) {
    return null;
  }

  const creation = (await client.mutation({
    createCompany: {
      __args: {
        data: {
          name: demande.raisonSociale,
          numeroOrias,
          regionCommerciale: demande.regionCommerciale ?? null,
          statutActivite: 'EN_AGREMENT',
        },
      },
      id: true,
    },
  } as never)) as { createCompany?: { id?: string } };

  return creation.createCompany?.id ?? null;
};

const creerConvention = async (
  client: CoreApiClient,
  demande: DemandeRecord,
  cabinetId: string,
): Promise<string | null> => {
  const creation = (await client.mutation({
    createConventionDistribution: {
      __args: {
        data: {
          reference: `CONV-${demande.reference ?? demande.id}`,
          cabinetId,
          dateSignature: new Date().toISOString().slice(0, 10),
          statut: 'EN_SIGNATURE',
          ...(demande.gammesDemandees?.length
            ? { gammesAutorisees: demande.gammesDemandees }
            : {}),
        },
      },
      id: true,
    },
  } as never)) as { createConventionDistribution?: { id?: string } };

  return creation.createConventionDistribution?.id ?? null;
};

const creerHabilitation = async (
  client: CoreApiClient,
  demande: DemandeRecord,
  cabinetId: string,
): Promise<string | null> => {
  const creation = (await client.mutation({
    createHabilitation: {
      __args: {
        data: {
          libelle: `${demande.raisonSociale ?? demande.reference} - habilitation produit`,
          typeHabilitation: 'PRODUIT',
          cabinetId,
          dateObtention: new Date().toISOString().slice(0, 10),
          statut: 'VALIDE',
          statutValidation: 'A_VALIDER',
          regionCommerciale: demande.regionCommerciale ?? null,
          partenaireUserId: demande.partenaireUserId ?? null,
        },
      },
      id: true,
    },
  } as never)) as { createHabilitation?: { id?: string } };

  return creation.createHabilitation?.id ?? null;
};

export const handler = async (
  payload: DatabaseEventPayload<ObjectRecordUpdateEvent<DemandeRecord>>,
): Promise<Record<string, unknown>> => {
  const demande = payload.properties.after;

  if (!demande?.id || demande.statut !== 'VALIDEE') {
    return {};
  }

  const client = new CoreApiClient();
  const cabinetId = await resoudreCabinet(client, demande);

  if (!cabinetId) {
    return { demandeId: demande.id, cabinetIntrouvable: true };
  }

  const suite = suiteAValidation(demande);

  const conventionIssueId =
    suite === 'CONVENTION'
      ? await creerConvention(client, demande, cabinetId)
      : null;
  const habilitationIssueId =
    suite === 'HABILITATION'
      ? await creerHabilitation(client, demande, cabinetId)
      : null;

  const misesAJour: Record<string, unknown> = {
    ...(demande.cabinetId ? {} : { cabinetId }),
    ...(conventionIssueId ? { conventionIssueId } : {}),
    ...(habilitationIssueId ? { habilitationIssueId } : {}),
    ...(demande.dateDecision
      ? {}
      : { dateDecision: new Date().toISOString() }),
  };

  if (Object.keys(misesAJour).length === 0) {
    return { demandeId: demande.id, dejaTraitee: true };
  }

  await client.mutation({
    updateDemande: {
      __args: { id: demande.id, data: misesAJour },
      id: true,
    },
  } as never);

  return { demandeId: demande.id, cabinetId, suite };
};

export default defineLogicFunction({
  universalIdentifier: FN_ON_DEMANDE_VALIDEE,
  name: 'on-demande-validee',
  description:
    "Matérialise la décision: crée le cabinet s'il manque, puis la convention ou l'habilitation issue de la demande.",
  timeoutSeconds: 120,
  handler,
  // `updatedFields` liste des **noms** de champs, pas des identifiants universels: le
  // serveur compare les noms portés par l'événement. Ce filtre ne s'applique qu'à l'action
  // `updated`, et un événement dont `updatedFields` est vide est alors rejeté.
  databaseEventTriggerSettings: {
    eventName: 'demande.updated',
    updatedFields: ['statut'],
  },
});
