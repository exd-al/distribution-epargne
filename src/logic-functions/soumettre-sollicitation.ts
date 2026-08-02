// Dépôt d'une sollicitation depuis le site public de l'assureur.
//
// Mêmes limites que la route de demande, et pour les mêmes raisons:
//
//   - **une route publique ne peut pas être authentifiée** (`isAuthRequired: true`
//     n'accepte qu'un JWT de session, pas une clé d'API): le contrôle est un secret
//     partagé en en-tête, vérifié en tout premier;
//   - **aucun chemin d'upload de fichier non authentifié n'existe dans Twenty**: la
//     sollicitation publique porte du texte et éventuellement un lien, jamais une pièce.
import { CoreApiClient } from 'twenty-client-sdk/core';
import { type RoutePayload, defineLogicFunction } from 'twenty-sdk/define';
import { z } from 'zod';

import {
  PRIORITES_SOLLICITATION,
  TYPES_SOLLICITATION,
} from 'src/constants/enums';
import { FN_SOUMETTRE_SOLLICITATION } from 'src/constants/view-ids';

import {
  normaliserNumeroOrias,
  referenceDeterministe,
} from './utils/reference-publique';
import { nombreDepuisVariable } from './utils/variables-application';

const ENTETE_SECRET = 'x-secret-formulaire';
const SLA_HEURES_DEFAUT = 48;

export const schemaSollicitationPublique = z.object({
  numeroOrias: z.string().trim().min(1).max(40),
  objet: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(4000),
  typeSollicitation: z.enum(TYPES_SOLLICITATION).optional(),
  priorite: z.enum(PRIORITES_SOLLICITATION).optional(),
  emailContact: z.email().optional(),
  lienDocuments: z.url().optional(),
});

export type SollicitationPublique = z.infer<typeof schemaSollicitationPublique>;

export type ReponseDepot =
  | { ok: true; reference: string }
  | { ok: false; motif: 'non_autorise' | 'donnees_invalides' | 'indisponible' };

type CabinetRattachement = {
  id: string;
  regionCommerciale?: string | null;
  partenaireUserId?: string | null;
  inspecteurRegionalId?: string | null;
};

export const referenceSollicitation = (
  entree: SollicitationPublique,
): string =>
  referenceDeterministe({
    prefixe: 'SOL',
    parties: [
      normaliserNumeroOrias(entree.numeroOrias),
      entree.objet,
      entree.message,
      entree.typeSollicitation ?? 'INFORMATION',
    ],
  });

export const dateEcheanceSla = (
  ouverture: Date,
  slaHeures: number,
): string => new Date(ouverture.getTime() + slaHeures * 3_600_000).toISOString();

export const construirePayloadSollicitation = ({
  entree,
  reference,
  cabinet,
  ouverture,
  slaHeures,
}: {
  entree: SollicitationPublique;
  reference: string;
  cabinet: CabinetRattachement | null;
  ouverture: Date;
  slaHeures: number;
}): Record<string, unknown> => ({
  reference,
  typeSollicitation: entree.typeSollicitation ?? 'INFORMATION',
  objet: entree.objet,
  message: entree.message,
  statut: 'OUVERTE',
  priorite: entree.priorite ?? 'NORMALE',
  dateOuverture: ouverture.toISOString(),
  dateEcheance: dateEcheanceSla(ouverture, slaHeures),
  horsSla: false,
  cabinetId: cabinet?.id ?? null,
  // Le périmètre est recopié dès l'écriture: une ligne sans région ni utilisateur
  // partenaire n'est pas invisible, elle échappe au prédicat et devient visible de tous.
  regionCommerciale: cabinet?.regionCommerciale ?? null,
  partenaireUserId: cabinet?.partenaireUserId ?? null,
  inspecteurId: cabinet?.inspecteurRegionalId ?? null,
});

const chercherCabinetParOrias = async (
  client: CoreApiClient,
  numeroOrias: string,
): Promise<CabinetRattachement | null> => {
  const reponse = (await client.query({
    companies: {
      __args: { filter: { numeroOrias: { eq: numeroOrias } }, first: 1 },
      edges: {
        node: {
          id: true,
          regionCommerciale: true,
          partenaireUserId: true,
          inspecteurRegionalId: true,
        },
      },
    },
  } as never)) as {
    companies?: { edges?: { node: CabinetRattachement }[] };
  };

  return reponse.companies?.edges?.[0]?.node ?? null;
};

const sollicitationExistante = async (
  client: CoreApiClient,
  reference: string,
): Promise<boolean> => {
  const reponse = (await client.query({
    sollicitations: {
      __args: { filter: { reference: { eq: reference } }, first: 1 },
      edges: { node: { id: true } },
    },
  } as never)) as { sollicitations?: { edges?: { node: { id: string } }[] } };

  return (reponse.sollicitations?.edges?.length ?? 0) > 0;
};

export const handler = async (
  evenement: RoutePayload,
): Promise<ReponseDepot> => {
  const secretAttendu = process.env.SECRET_FORMULAIRE_PUBLIC;
  const secretFourni = evenement.headers?.[ENTETE_SECRET];

  if (
    typeof secretAttendu !== 'string' ||
    secretAttendu === '' ||
    secretFourni !== secretAttendu
  ) {
    return { ok: false, motif: 'non_autorise' };
  }

  const analyse = schemaSollicitationPublique.safeParse(evenement.body);

  if (!analyse.success) {
    return { ok: false, motif: 'donnees_invalides' };
  }

  const entree = analyse.data;
  const reference = referenceSollicitation(entree);

  try {
    const client = new CoreApiClient();

    if (await sollicitationExistante(client, reference)) {
      return { ok: true, reference };
    }

    const numeroOrias = normaliserNumeroOrias(entree.numeroOrias);
    const cabinet = numeroOrias
      ? await chercherCabinetParOrias(client, numeroOrias)
      : null;

    await client.mutation({
      createSollicitation: {
        __args: {
          data: construirePayloadSollicitation({
            entree,
            reference,
            cabinet,
            ouverture: new Date(),
            slaHeures: nombreDepuisVariable(
              'SLA_SOLLICITATION_HEURES',
              SLA_HEURES_DEFAUT,
            ),
          }),
        },
        id: true,
      },
    } as never);

    return { ok: true, reference };
  } catch {
    return { ok: false, motif: 'indisponible' };
  }
};

export default defineLogicFunction({
  universalIdentifier: FN_SOUMETTRE_SOLLICITATION,
  name: 'soumettre-sollicitation',
  description:
    'Reçoit une sollicitation déposée depuis le formulaire public, rapprochée du cabinet par son numéro ORIAS.',
  timeoutSeconds: 30,
  handler,
  httpRouteTriggerSettings: {
    path: '/sollicitations-publiques',
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: [ENTETE_SECRET],
  },
});
