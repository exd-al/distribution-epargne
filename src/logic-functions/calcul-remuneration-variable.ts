import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_CALCUL_REMUNERATION } from 'src/constants/view-ids';

import { fetchAllRecords } from './utils/fetch-all-records';
import { nombreDepuisVariable } from './utils/variables-application';

const SEUIL_DECLENCHEMENT_DEFAUT = 80;
const PLAFOND_ATTEINTE_DEFAUT = 150;

type Montant = { amountMicros?: number | null } | null;

type ObjectifRecord = {
  matriculeConseiller?: string | null;
  moisDebut?: string | null;
  moisFin?: string | null;
  niveau?: string | null;
  tauxAtteinte?: number | null;
  poidsVariable?: number | null;
};

type RemunerationRecord = {
  id: string;
  matriculeConseiller?: string | null;
  moisDebut?: string | null;
  moisFin?: string | null;
  statut?: string | null;
  baseCalcul?: Montant;
  tauxAtteintePondere?: number | null;
  montantVariable?: Montant;
};

const montant = (valeur: Montant | undefined) =>
  (valeur?.amountMicros ?? 0) / 1_000_000;

const euros = (valeur: number) => ({
  amountMicros: Math.round(valeur) * 1_000_000,
  currencyCode: 'EUR',
});

// Moyenne des taux d'atteinte pondérée par le poids de chaque objectif. Un poids absent
// vaut 1: un objectif sans pondération explicite compte autant que les autres, ce qui
// vaut mieux que de le faire disparaître du calcul en silence.
export const tauxPondere = (
  objectifs: { tauxAtteinte?: number | null; poidsVariable?: number | null }[],
): number => {
  const poidsTotal = objectifs.reduce(
    (total, objectif) => total + (objectif.poidsVariable ?? 1),
    0,
  );

  if (poidsTotal === 0) {
    return 0;
  }

  const somme = objectifs.reduce(
    (total, objectif) =>
      total + (objectif.tauxAtteinte ?? 0) * (objectif.poidsVariable ?? 1),
    0,
  );

  return Number((somme / poidsTotal).toFixed(1));
};

// Sous le seuil de déclenchement, rien n'est dû: c'est la règle habituelle d'un variable
// commercial, et elle doit être visible dans le calcul plutôt que subie à la lecture du
// résultat. Le plafond protège l'assureur d'un exercice exceptionnel.
export const montantVariable = ({
  taux,
  base,
  seuil,
  plafond,
}: {
  taux: number;
  base: number;
  seuil: number;
  plafond: number;
}): number => {
  if (taux < seuil) {
    return 0;
  }

  return Math.round((base * Math.min(taux, plafond)) / 100);
};

export const handler = async (): Promise<Record<string, unknown>> => {
  const client = new CoreApiClient();
  const seuil = nombreDepuisVariable(
    'SEUIL_DECLENCHEMENT_VARIABLE',
    SEUIL_DECLENCHEMENT_DEFAUT,
  );
  const plafond = nombreDepuisVariable(
    'PLAFOND_ATTEINTE_VARIABLE',
    PLAFOND_ATTEINTE_DEFAUT,
  );

  const remunerations = await fetchAllRecords<RemunerationRecord>({
    client,
    collection: 'remunerationsVariables',
    selection: {
      id: true,
      matriculeConseiller: true,
      moisDebut: true,
      moisFin: true,
      statut: true,
      baseCalcul: { amountMicros: true },
      tauxAtteintePondere: true,
      montantVariable: { amountMicros: true },
    },
  });

  if (remunerations.length === 0) {
    return { remunerations: 0, misesAJour: 0 };
  }

  const objectifs = await fetchAllRecords<ObjectifRecord>({
    client,
    collection: 'objectifs',
    selection: {
      matriculeConseiller: true,
      moisDebut: true,
      moisFin: true,
      niveau: true,
      tauxAtteinte: true,
      poidsVariable: true,
    },
  });

  let misesAJour = 0;

  for (const remuneration of remunerations) {
    // Une part validée ou payée ne se recalcule pas: elle a été arrêtée par les
    // ressources humaines, la recalculer réécrirait un montant déjà communiqué.
    if (remuneration.statut !== 'SIMULEE') {
      continue;
    }

    const objectifsDuPerimetre = objectifs.filter(
      (objectif) =>
        objectif.niveau === 'CONSEILLER' &&
        objectif.matriculeConseiller === remuneration.matriculeConseiller &&
        objectif.moisDebut === remuneration.moisDebut &&
        objectif.moisFin === remuneration.moisFin,
    );

    if (objectifsDuPerimetre.length === 0) {
      continue;
    }

    const taux = tauxPondere(objectifsDuPerimetre);
    const variable = montantVariable({
      taux,
      base: montant(remuneration.baseCalcul),
      seuil,
      plafond,
    });

    if (
      remuneration.tauxAtteintePondere === taux &&
      Math.round(montant(remuneration.montantVariable)) === variable
    ) {
      continue;
    }

    await client.mutation({
      updateRemunerationVariable: {
        __args: {
          id: remuneration.id,
          data: {
            tauxAtteintePondere: taux,
            montantVariable: euros(variable),
          },
        },
        id: true,
      },
    } as never);

    misesAJour += 1;
  }

  return { remunerations: remunerations.length, misesAJour };
};

export default defineLogicFunction({
  universalIdentifier: FN_CALCUL_REMUNERATION,
  name: 'calcul-remuneration-variable',
  description:
    "Simule chaque début de mois la part variable des conseillers à partir de leurs objectifs.",
  timeoutSeconds: 250,
  handler,
  cronTriggerSettings: { pattern: '0 6 1 * *' },
});
