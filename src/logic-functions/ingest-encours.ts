import { CoreApiClient } from 'twenty-client-sdk/core';
import { type RoutePayload, defineLogicFunction } from 'twenty-sdk/define';

import { fetchAllRecords } from './utils/fetch-all-records';

type LigneFlux = {
  numeroOrias: string;
  mois: string;
  codeProduit?: string;
  collecteBrute: number;
  rachats: number;
  encoursFinMois: number;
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
  famille?: string | null;
};

const euros = (valeur: number) => ({
  amountMicros: Math.round(valeur) * 1_000_000,
  currencyCode: 'EUR',
});

const estLigneValide = (ligne: unknown): ligne is LigneFlux => {
  const candidat = ligne as Partial<LigneFlux>;

  return (
    typeof candidat?.numeroOrias === 'string' &&
    typeof candidat?.mois === 'string' &&
    typeof candidat?.collecteBrute === 'number' &&
    typeof candidat?.rachats === 'number' &&
    typeof candidat?.encoursFinMois === 'number'
  );
};

// Point d'entrée du flux mensuel du SI de gestion. Le CRM ne remplace pas le SI:
// il en consomme une extraction par cabinet et par mois, rapprochée sur le numéro
// ORIAS. Rejouer le même flux met à jour les lignes au lieu de les dupliquer, ce qui
// permet de recevoir des corrections a posteriori.
export const handler = async (
  event: RoutePayload,
): Promise<Record<string, unknown>> => {
  const body = event.body as { lignes?: unknown[] } | null;
  const lignesBrutes = Array.isArray(body?.lignes) ? body.lignes : [];
  const lignes = lignesBrutes.filter(estLigneValide);
  const rejetees = lignesBrutes.length - lignes.length;

  if (lignes.length === 0) {
    return { ingerees: 0, rejetees, erreur: 'Aucune ligne exploitable' };
  }

  const client = new CoreApiClient();

  // On ne remonte que les cabinets cités dans le flux, pas tout le référentiel.
  const oriasDuFlux = [...new Set(lignes.map((ligne) => ligne.numeroOrias))];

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
    if (cabinet.numeroOrias) {
      cabinetParOrias.set(cabinet.numeroOrias, cabinet);
    }
  }

  const produits = await fetchAllRecords<ProduitRecord>({
    client,
    collection: 'produits',
    selection: { id: true, codeProduit: true, famille: true },
  });

  const produitParCode = new Map<string, ProduitRecord>();

  for (const produit of produits) {
    if (produit.codeProduit) {
      produitParCode.set(produit.codeProduit, produit);
    }
  }

  const inconnus: string[] = [];
  const aCreer: Record<string, unknown>[] = [];

  for (const ligne of lignes) {
    const cabinet = cabinetParOrias.get(ligne.numeroOrias);

    if (!cabinet) {
      inconnus.push(ligne.numeroOrias);
      continue;
    }

    const produit = ligne.codeProduit
      ? produitParCode.get(ligne.codeProduit)
      : undefined;
    const mois = `${ligne.mois.slice(0, 7)}-01`;

    aCreer.push({
      libelle: `${ligne.mois.slice(0, 7)} ${cabinet.name ?? cabinet.numeroOrias}`,
      mois,
      cabinetId: cabinet.id,
      produitId: produit?.id ?? null,
      collecteBrute: euros(ligne.collecteBrute),
      rachats: euros(ligne.rachats),
      collecteNette: euros(ligne.collecteBrute - ligne.rachats),
      encoursFinMois: euros(ligne.encoursFinMois),
      regionCommerciale: cabinet.regionCommerciale ?? null,
      familleProduit: produit?.famille ?? null,
      inspecteurId: cabinet.inspecteurRegionalId ?? null,
      partenaireUserId: cabinet.partenaireUserId ?? null,
    });
  }

  // Le rapprochement se fait sur (cabinet, mois): on purge la ligne existante avant
  // de réécrire, faute de contrainte d'unicité côté modèle.
  for (const ligne of aCreer) {
    const existantes = (await client.query({
      encoursMensuels: {
        __args: {
          filter: {
            cabinetId: { eq: ligne.cabinetId },
            mois: { eq: ligne.mois },
          },
          first: 10,
        },
        edges: { node: { id: true } },
      },
    } as never)) as { encoursMensuels?: { edges?: { node: { id: string } }[] } };

    const existante = existantes.encoursMensuels?.edges?.[0]?.node?.id;

    if (existante) {
      await client.mutation({
        updateEncoursMensuel: {
          __args: { id: existante, data: ligne },
          id: true,
        },
      } as never);
      continue;
    }

    await client.mutation({
      createEncoursMensuel: { __args: { data: ligne }, id: true },
    } as never);
  }

  return {
    ingerees: aCreer.length,
    rejetees,
    oriasInconnus: [...new Set(inconnus)],
  };
};

export default defineLogicFunction({
  universalIdentifier: 'ca1acf06-0004-4000-8000-000000000000',
  name: 'ingest-encours',
  description:
    "Ingère le flux mensuel d'encours du SI de gestion, rapproché sur le numéro ORIAS du cabinet.",
  timeoutSeconds: 250,
  handler,
  httpRouteTriggerSettings: {
    path: '/flux-encours',
    httpMethod: 'POST',
    isAuthRequired: true,
  },
});
