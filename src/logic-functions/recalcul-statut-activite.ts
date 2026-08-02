import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { fetchAllRecords } from './utils/fetch-all-records';
import { nombreDepuisVariable } from './utils/variables-application';

const SEUIL_DORMANCE_JOURS_DEFAUT = 90;

type Montant = { amountMicros?: number | null } | null;

type EncoursRecord = {
  cabinetId?: string | null;
  mois?: string | null;
  collecteNette?: Montant;
  encoursFinMois?: Montant;
};

type CabinetRecord = {
  id: string;
  statutActivite?: string | null;
  dateDernierContact?: string | null;
  collecteNetteYtd?: Montant;
  encoursTotal?: Montant;
};

const montant = (valeur: Montant | undefined) =>
  (valeur?.amountMicros ?? 0) / 1_000_000;

const euros = (valeur: number) => ({
  amountMicros: Math.round(valeur) * 1_000_000,
  currencyCode: 'EUR',
});

// Un cabinet en cours d'agrément le reste tant qu'il n'a pas produit.
export const calculerStatutActivite = ({
  statutActuel,
  collecte12Mois,
  joursDepuisContact,
  seuilDormanceJours,
}: {
  statutActuel: string | null | undefined;
  collecte12Mois: number;
  joursDepuisContact: number;
  seuilDormanceJours: number;
}): string => {
  if (statutActuel === 'EN_AGREMENT' && collecte12Mois === 0) {
    return 'EN_AGREMENT';
  }

  if (collecte12Mois < 0) {
    return 'DECOLLECTE';
  }

  if (collecte12Mois === 0 || joursDepuisContact > seuilDormanceJours) {
    return 'DORMANT';
  }

  return 'ACTIF';
};

// Ce que le cron doit écrire, ou rien. Écrire à l'identique n'est pas neutre: chaque
// mutation réémet un événement de mise à jour qui réveille les déclencheurs, et surtout le
// compteur de sorties cesse de vouloir dire quelque chose. Un cron qui rapporte le même
// nombre chaque nuit ne peut plus servir à détecter une divergence.
export const ecartCabinet = ({
  cabinet,
  statutActivite,
  collecteYtd,
  encoursTotal,
}: {
  cabinet: CabinetRecord;
  statutActivite: string;
  collecteYtd: number;
  encoursTotal: number;
}): Record<string, unknown> | null => {
  const ecart: Record<string, unknown> = {};

  if (cabinet.statutActivite !== statutActivite) {
    ecart.statutActivite = statutActivite;
  }

  if (montant(cabinet.collecteNetteYtd) !== Math.round(collecteYtd)) {
    ecart.collecteNetteYtd = euros(collecteYtd);
  }

  if (montant(cabinet.encoursTotal) !== Math.round(encoursTotal)) {
    ecart.encoursTotal = euros(encoursTotal);
  }

  return Object.keys(ecart).length === 0 ? null : ecart;
};

// Le statut d'activité d'un cabinet est une lecture de ses douze derniers mois de
// collecte, pas une étiquette posée à la main. Ce recalcul quotidien est ce qui rend
// la vue "Cabinets à relancer" utilisable sans entretien.
export const handler = async (): Promise<Record<string, unknown>> => {
  const client = new CoreApiClient();
  const aujourdhui = new Date();
  const seuilDormanceJours = nombreDepuisVariable(
    'SEUIL_DORMANCE_JOURS',
    SEUIL_DORMANCE_JOURS_DEFAUT,
  );
  const debutAnnee = `${aujourdhui.getUTCFullYear()}-01-01`;
  const douzeMois = new Date(aujourdhui);
  douzeMois.setUTCMonth(douzeMois.getUTCMonth() - 12);

  const cabinets = await fetchAllRecords<CabinetRecord>({
    client,
    collection: 'companies',
    selection: {
      id: true,
      statutActivite: true,
      dateDernierContact: true,
      collecteNetteYtd: { amountMicros: true },
      encoursTotal: { amountMicros: true },
    },
  });

  const lignes = await fetchAllRecords<EncoursRecord>({
    client,
    collection: 'encoursMensuels',
    selection: {
      cabinetId: true,
      mois: true,
      collecteNette: { amountMicros: true },
      encoursFinMois: { amountMicros: true },
    },
  });

  const agregatParCabinet = new Map<
    string,
    { collecteYtd: number; collecte12Mois: number; dernierEncours: number; dernierMois: string }
  >();

  for (const ligne of lignes) {
    if (!ligne.cabinetId || !ligne.mois) {
      continue;
    }

    const agregat = agregatParCabinet.get(ligne.cabinetId) ?? {
      collecteYtd: 0,
      collecte12Mois: 0,
      dernierEncours: 0,
      dernierMois: '',
    };

    const collecte = montant(ligne.collecteNette);

    if (ligne.mois >= debutAnnee) {
      agregat.collecteYtd += collecte;
    }

    if (ligne.mois >= douzeMois.toISOString().slice(0, 10)) {
      agregat.collecte12Mois += collecte;
    }

    if (ligne.mois > agregat.dernierMois) {
      agregat.dernierMois = ligne.mois;
      agregat.dernierEncours = montant(ligne.encoursFinMois);
    }

    agregatParCabinet.set(ligne.cabinetId, agregat);
  }

  let misesAJour = 0;

  for (const cabinet of cabinets) {
    const agregat = agregatParCabinet.get(cabinet.id);

    if (!agregat) {
      continue;
    }

    const joursDepuisContact = cabinet.dateDernierContact
      ? Math.floor(
          (aujourdhui.getTime() -
            new Date(`${cabinet.dateDernierContact}T00:00:00.000Z`).getTime()) /
            86_400_000,
        )
      : Number.POSITIVE_INFINITY;

    const statutActivite = calculerStatutActivite({
      statutActuel: cabinet.statutActivite,
      collecte12Mois: agregat.collecte12Mois,
      joursDepuisContact,
      seuilDormanceJours,
    });

    const ecart = ecartCabinet({
      cabinet,
      statutActivite,
      collecteYtd: agregat.collecteYtd,
      encoursTotal: agregat.dernierEncours,
    });

    if (!ecart) {
      continue;
    }

    await client.mutation({
      updateCompany: {
        __args: { id: cabinet.id, data: ecart },
        id: true,
      },
    } as never);

    misesAJour += 1;
  }

  return { cabinets: cabinets.length, misesAJour };
};

export default defineLogicFunction({
  universalIdentifier: 'ca1acf06-0003-4000-8000-000000000000',
  name: 'recalcul-statut-activite',
  description:
    "Recalcule chaque nuit la collecte YTD, l'encours et le statut d'activité de chaque cabinet à partir des encours mensuels.",
  timeoutSeconds: 250,
  handler,
  cronTriggerSettings: { pattern: '30 5 * * *' },
});
