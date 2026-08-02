import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_RECALCUL_OBJECTIFS } from 'src/constants/view-ids';

import { fetchAllRecords } from './utils/fetch-all-records';

type Montant = { amountMicros?: number | null } | null;

type ObjectifRecord = {
  id: string;
  niveau?: string | null;
  indicateur?: string | null;
  canalDistribution?: string | null;
  moisDebut?: string | null;
  moisFin?: string | null;
  codeAgence?: string | null;
  matriculeConseiller?: string | null;
  regionCommerciale?: string | null;
  cibleMontant?: Montant;
  realiseMontant?: Montant;
  tauxAtteinte?: number | null;
  statutAtteinte?: string | null;
};

type EncoursRecord = {
  mois?: string | null;
  canalDistribution?: string | null;
  codeAgence?: string | null;
  regionCommerciale?: string | null;
  collecteBrute?: Montant;
  collecteNette?: Montant;
  encoursFinMois?: Montant;
};

type ContratRecord = {
  dateEffet?: string | null;
  canalDistribution?: string | null;
  codeAgence?: string | null;
  matriculeConseiller?: string | null;
  regionCommerciale?: string | null;
  primeInitiale?: Montant;
  encours?: Montant;
};

const montant = (valeur: Montant | undefined) =>
  (valeur?.amountMicros ?? 0) / 1_000_000;

const euros = (valeur: number) => ({
  amountMicros: Math.round(valeur) * 1_000_000,
  currencyCode: 'EUR',
});

const dansLaPeriode = (
  date: string | null | undefined,
  debut: string | null | undefined,
  fin: string | null | undefined,
) => {
  if (!date) {
    return false;
  }

  const jour = date.slice(0, 10);

  return (!debut || jour >= debut.slice(0, 10)) && (!fin || jour <= fin.slice(0, 10));
};

const correspondAuPerimetre = (
  objectif: ObjectifRecord,
  ligne: { codeAgence?: string | null; regionCommerciale?: string | null; matriculeConseiller?: string | null },
) => {
  if (objectif.niveau === 'CONSEILLER') {
    return (
      !!objectif.matriculeConseiller &&
      ligne.matriculeConseiller === objectif.matriculeConseiller
    );
  }

  if (objectif.niveau === 'AGENCE') {
    return !!objectif.codeAgence && ligne.codeAgence === objectif.codeAgence;
  }

  if (objectif.niveau === 'REGION') {
    return (
      !!objectif.regionCommerciale &&
      ligne.regionCommerciale === objectif.regionCommerciale
    );
  }

  return true;
};

const correspondAuCanal = (
  objectif: ObjectifRecord,
  canal: string | null | undefined,
) =>
  !objectif.canalDistribution ||
  objectif.canalDistribution === 'TOUS' ||
  canal === objectif.canalDistribution;

// Le taux, l'écart et le statut sont matérialisés parce que Twenty n'a ni champ formule
// ni rollup: un calcul fait à l'affichage ne remonterait dans aucun agrégat, aucun tri et
// aucune alerte. Les seuils sont ceux de la conversation commerciale, pas une convention
// technique: sous 80 % on est en retard, à 100 % la cible est tenue.
export const calculerAtteinte = ({
  cible,
  realise,
}: {
  cible: number;
  realise: number;
}): { taux: number; ecart: number; statut: string } => {
  const taux = cible > 0 ? Number(((realise / cible) * 100).toFixed(1)) : 0;

  return {
    taux,
    ecart: Math.round(realise - cible),
    statut:
      taux < 80
        ? 'EN_RETARD'
        : taux < 100
          ? 'EN_LIGNE'
          : taux < 110
            ? 'ATTEINT'
            : 'DEPASSE',
  };
};

// Un objectif de conseiller ne peut pas se lire dans la table d'encours: elle est
// alimentée par le SI de gestion au grain de l'agence et du mois, sans matricule. La
// production individuelle se lit donc dans les contrats, à leur date d'effet. Les niveaux
// agence, région et réseau, eux, viennent bien des encours, qui sont la source de vérité
// financière.
export const agregerRealise = ({
  objectif,
  encours,
  contrats,
}: {
  objectif: ObjectifRecord;
  encours: EncoursRecord[];
  contrats: ContratRecord[];
}): number => {
  if (objectif.niveau === 'CONSEILLER') {
    return contrats
      .filter(
        (contrat) =>
          dansLaPeriode(contrat.dateEffet, objectif.moisDebut, objectif.moisFin) &&
          correspondAuCanal(objectif, contrat.canalDistribution) &&
          correspondAuPerimetre(objectif, contrat),
      )
      .reduce(
        (total, contrat) =>
          total +
          montant(
            objectif.indicateur === 'ENCOURS'
              ? contrat.encours
              : contrat.primeInitiale,
          ),
        0,
      );
  }

  const lignes = encours.filter(
    (ligne) =>
      dansLaPeriode(ligne.mois, objectif.moisDebut, objectif.moisFin) &&
      correspondAuCanal(objectif, ligne.canalDistribution) &&
      correspondAuPerimetre(objectif, ligne),
  );

  // Un encours est un stock, pas un flux: on prend la dernière photo de la période, pas
  // la somme des douze mois, qui n'aurait aucun sens.
  if (objectif.indicateur === 'ENCOURS') {
    const dernier = lignes
      .slice()
      .sort((a, b) => (a.mois ?? '').localeCompare(b.mois ?? ''))
      .at(-1);

    return montant(dernier?.encoursFinMois);
  }

  return lignes.reduce(
    (total, ligne) =>
      total +
      montant(
        objectif.indicateur === 'COLLECTE_BRUTE'
          ? ligne.collecteBrute
          : ligne.collecteNette,
      ),
    0,
  );
};

export const handler = async (): Promise<Record<string, unknown>> => {
  const client = new CoreApiClient();

  const objectifs = await fetchAllRecords<ObjectifRecord>({
    client,
    collection: 'objectifs',
    selection: {
      id: true,
      niveau: true,
      indicateur: true,
      canalDistribution: true,
      moisDebut: true,
      moisFin: true,
      codeAgence: true,
      matriculeConseiller: true,
      regionCommerciale: true,
      cibleMontant: { amountMicros: true },
      realiseMontant: { amountMicros: true },
      tauxAtteinte: true,
      statutAtteinte: true,
    },
  });

  if (objectifs.length === 0) {
    return { objectifs: 0, misesAJour: 0 };
  }

  const encours = await fetchAllRecords<EncoursRecord>({
    client,
    collection: 'encoursMensuels',
    selection: {
      mois: true,
      canalDistribution: true,
      codeAgence: true,
      regionCommerciale: true,
      collecteBrute: { amountMicros: true },
      collecteNette: { amountMicros: true },
      encoursFinMois: { amountMicros: true },
    },
  });

  const contrats = await fetchAllRecords<ContratRecord>({
    client,
    collection: 'contrats',
    selection: {
      dateEffet: true,
      canalDistribution: true,
      codeAgence: true,
      matriculeConseiller: true,
      regionCommerciale: true,
      primeInitiale: { amountMicros: true },
      encours: { amountMicros: true },
    },
  });

  const maintenant = new Date().toISOString();
  let misesAJour = 0;

  for (const objectif of objectifs) {
    const realise = agregerRealise({ objectif, encours, contrats });
    const { taux, ecart, statut } = calculerAtteinte({
      cible: montant(objectif.cibleMontant),
      realise,
    });

    const inchange =
      Math.round(montant(objectif.realiseMontant)) === Math.round(realise) &&
      objectif.tauxAtteinte === taux &&
      objectif.statutAtteinte === statut;

    if (inchange) {
      continue;
    }

    await client.mutation({
      updateObjectif: {
        __args: {
          id: objectif.id,
          data: {
            realiseMontant: euros(realise),
            tauxAtteinte: taux,
            ecart: euros(ecart),
            statutAtteinte: statut,
            dateCalcul: maintenant,
          },
        },
        id: true,
      },
    } as never);

    misesAJour += 1;
  }

  return { objectifs: objectifs.length, misesAJour };
};

export default defineLogicFunction({
  universalIdentifier: FN_RECALCUL_OBJECTIFS,
  name: 'recalcul-objectifs',
  description:
    "Recalcule chaque nuit le réalisé, le taux d'atteinte et le statut de chaque objectif.",
  timeoutSeconds: 250,
  handler,
  cronTriggerSettings: { pattern: '0 4 * * *' },
});
