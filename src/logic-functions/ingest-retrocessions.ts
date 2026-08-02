import { CoreApiClient } from 'twenty-client-sdk/core';
import { type RoutePayload, defineLogicFunction } from 'twenty-sdk/define';

import { FN_INGEST_RETROCESSIONS } from 'src/constants/view-ids';

import { fetchAllRecords } from './utils/fetch-all-records';
import { normaliserNumeroOrias } from './utils/reference-publique';

// Le SI de gestion doit envoyer des lots, pas une requête par ligne: une clé d'API est
// plafonnée à 100 requêtes par 60 secondes, et un flux mensuel de quelques milliers de
// lignes épuiserait ce quota en quelques secondes. Un lot est borné pour rester sous le
// timeout de la fonction; au-delà, la route refuse et demande de paginer.
const LIGNES_PAR_LOT = 500;

type LigneFlux = {
  numeroOrias: string;
  mois: string;
  codeProduit?: string;
  assiette: number;
  tauxApplique: number;
  montantBrut: number;
  montantNet: number;
  statutPaiement?: string;
  datePaiement?: string;
  referenceReglement?: string;
};

type CabinetRecord = {
  id: string;
  name?: string | null;
  numeroOrias?: string | null;
  regionCommerciale?: string | null;
  inspecteurRegionalId?: string | null;
  partenaireUserId?: string | null;
};

type ProduitRecord = {
  id: string;
  codeProduit?: string | null;
  nom?: string | null;
};

const euros = (valeur: number) => ({
  amountMicros: Math.round(valeur * 1_000_000),
  currencyCode: 'EUR',
});

export const estLigneValide = (ligne: unknown): ligne is LigneFlux => {
  const candidat = ligne as Partial<LigneFlux>;

  return (
    typeof candidat?.numeroOrias === 'string' &&
    typeof candidat?.mois === 'string' &&
    typeof candidat?.assiette === 'number' &&
    typeof candidat?.tauxApplique === 'number' &&
    typeof candidat?.montantBrut === 'number' &&
    typeof candidat?.montantNet === 'number'
  );
};

export const libelleRetrocession = ({
  cabinet,
  mois,
  produit,
}: {
  cabinet: string;
  mois: string;
  produit?: string | null;
}): string =>
  [cabinet, mois.slice(0, 7), produit].filter(Boolean).join(' - ');

export const handler = async (
  evenement: RoutePayload,
): Promise<Record<string, unknown>> => {
  const corps = evenement.body as { lignes?: unknown[] } | null;
  const lignesBrutes = Array.isArray(corps?.lignes) ? corps.lignes : [];

  if (lignesBrutes.length > LIGNES_PAR_LOT) {
    return {
      ingerees: 0,
      erreur: `Lot trop volumineux: ${LIGNES_PAR_LOT} lignes au maximum par appel.`,
    };
  }

  const lignes = lignesBrutes.filter(estLigneValide);
  const rejetees = lignesBrutes.length - lignes.length;

  if (lignes.length === 0) {
    return { ingerees: 0, rejetees, erreur: 'Aucune ligne exploitable' };
  }

  const client = new CoreApiClient();

  const oriasDuFlux = [
    ...new Set(
      lignes
        .map((ligne) => normaliserNumeroOrias(ligne.numeroOrias))
        .filter((orias): orias is string => orias !== null),
    ),
  ];

  const cabinets = await fetchAllRecords<CabinetRecord>({
    client,
    collection: 'companies',
    filter: { numeroOrias: { in: oriasDuFlux } },
    selection: {
      id: true,
      name: true,
      numeroOrias: true,
      regionCommerciale: true,
      inspecteurRegionalId: true,
      partenaireUserId: true,
    },
  });

  const cabinetParOrias = new Map<string, CabinetRecord>();

  for (const cabinet of cabinets) {
    const orias = normaliserNumeroOrias(cabinet.numeroOrias);

    if (orias) {
      cabinetParOrias.set(orias, cabinet);
    }
  }

  const produits = await fetchAllRecords<ProduitRecord>({
    client,
    collection: 'produits',
    selection: { id: true, codeProduit: true, nom: true },
  });

  const produitParCode = new Map<string, ProduitRecord>();

  for (const produit of produits) {
    if (produit.codeProduit) {
      produitParCode.set(produit.codeProduit, produit);
    }
  }

  const inconnus: string[] = [];
  const aEcrire: Record<string, unknown>[] = [];

  for (const ligne of lignes) {
    const orias = normaliserNumeroOrias(ligne.numeroOrias);
    const cabinet = orias ? cabinetParOrias.get(orias) : undefined;

    if (!cabinet) {
      inconnus.push(ligne.numeroOrias);
      continue;
    }

    const produit = ligne.codeProduit
      ? produitParCode.get(ligne.codeProduit)
      : undefined;

    aEcrire.push({
      libelle: libelleRetrocession({
        cabinet: cabinet.name ?? cabinet.numeroOrias ?? 'Cabinet',
        mois: ligne.mois,
        produit: produit?.nom,
      }),
      mois: `${ligne.mois.slice(0, 7)}-01`,
      cabinetId: cabinet.id,
      produitId: produit?.id ?? null,
      assiette: euros(ligne.assiette),
      tauxApplique: ligne.tauxApplique,
      montantBrut: euros(ligne.montantBrut),
      montantNet: euros(ligne.montantNet),
      statutPaiement: ligne.statutPaiement ?? 'A_PAYER',
      ...(ligne.datePaiement ? { datePaiement: ligne.datePaiement } : {}),
      ...(ligne.referenceReglement
        ? { referenceReglement: ligne.referenceReglement }
        : {}),
      regionCommerciale: cabinet.regionCommerciale ?? null,
      inspecteurId: cabinet.inspecteurRegionalId ?? null,
      partenaireUserId: cabinet.partenaireUserId ?? null,
    });
  }

  // Rapprochement sur (cabinet, mois, produit): rejouer le flux corrige la ligne au lieu
  // de la dupliquer, ce qui est le cas courant quand le SI renvoie un mois régularisé.
  for (const ligne of aEcrire) {
    const existantes = (await client.query({
      retrocessions: {
        __args: {
          filter: {
            cabinetId: { eq: ligne.cabinetId },
            mois: { eq: ligne.mois },
            ...(ligne.produitId
              ? { produitId: { eq: ligne.produitId } }
              : {}),
          },
          first: 10,
        },
        edges: { node: { id: true } },
      },
    } as never)) as { retrocessions?: { edges?: { node: { id: string } }[] } };

    const existante = existantes.retrocessions?.edges?.[0]?.node?.id;

    if (existante) {
      await client.mutation({
        updateRetrocession: {
          __args: { id: existante, data: ligne },
          id: true,
        },
      } as never);
      continue;
    }

    await client.mutation({
      createRetrocession: { __args: { data: ligne }, id: true },
    } as never);
  }

  return {
    ingerees: aEcrire.length,
    rejetees,
    oriasInconnus: [...new Set(inconnus)],
  };
};

export default defineLogicFunction({
  universalIdentifier: FN_INGEST_RETROCESSIONS,
  name: 'ingest-retrocessions',
  description:
    "Ingère le flux mensuel de rétrocessions du SI de gestion, rapproché sur le numéro ORIAS du cabinet.",
  timeoutSeconds: 250,
  handler,
  httpRouteTriggerSettings: {
    path: '/flux-retrocessions',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
