import { describe, expect, it } from 'vitest';

import {
  montantVariable,
  tauxPondere,
} from '../calcul-remuneration-variable';
import { agregerRealise, calculerAtteinte } from '../recalcul-objectifs';

const euros = (valeur: number) => ({ amountMicros: valeur * 1_000_000 });

describe("taux d'atteinte", () => {
  it('classe sur les seuils commerciaux, bornes comprises', () => {
    expect(calculerAtteinte({ cible: 100, realise: 79 }).statut).toBe('EN_RETARD');
    expect(calculerAtteinte({ cible: 100, realise: 80 }).statut).toBe('EN_LIGNE');
    expect(calculerAtteinte({ cible: 100, realise: 99 }).statut).toBe('EN_LIGNE');
    expect(calculerAtteinte({ cible: 100, realise: 100 }).statut).toBe('ATTEINT');
    expect(calculerAtteinte({ cible: 100, realise: 109 }).statut).toBe('ATTEINT');
    expect(calculerAtteinte({ cible: 100, realise: 110 }).statut).toBe('DEPASSE');
  });

  it("ne divise pas par une cible nulle", () => {
    expect(calculerAtteinte({ cible: 0, realise: 5_000 })).toEqual({
      taux: 0,
      ecart: 5_000,
      statut: 'EN_RETARD',
    });
  });

  it("chiffre l'écart en valeur, pas en pourcentage", () => {
    expect(calculerAtteinte({ cible: 100_000, realise: 82_500 }).ecart).toBe(-17_500);
  });
});

describe('agrégation du réalisé', () => {
  const encours = [
    {
      mois: '2026-01-01',
      canalDistribution: 'SALARIE',
      codeAgence: 'AG-IDF-1',
      regionCommerciale: 'IDF',
      collecteBrute: euros(100),
      collecteNette: euros(60),
      encoursFinMois: euros(1_000),
    },
    {
      mois: '2026-02-01',
      canalDistribution: 'SALARIE',
      codeAgence: 'AG-IDF-1',
      regionCommerciale: 'IDF',
      collecteBrute: euros(200),
      collecteNette: euros(140),
      encoursFinMois: euros(1_200),
    },
    {
      mois: '2026-02-01',
      canalDistribution: 'CGP',
      codeAgence: null,
      regionCommerciale: 'IDF',
      collecteBrute: euros(999),
      collecteNette: euros(999),
      encoursFinMois: euros(9_999),
    },
  ];

  const contrats = [
    {
      dateEffet: '2026-01-15',
      canalDistribution: 'SALARIE',
      codeAgence: 'AG-IDF-1',
      matriculeConseiller: 'C00008',
      regionCommerciale: 'IDF',
      primeInitiale: euros(30),
      encours: euros(31),
    },
    {
      dateEffet: '2026-02-20',
      canalDistribution: 'SALARIE',
      codeAgence: 'AG-IDF-1',
      matriculeConseiller: 'C00008',
      regionCommerciale: 'IDF',
      primeInitiale: euros(50),
      encours: euros(52),
    },
    {
      dateEffet: '2026-02-20',
      canalDistribution: 'SALARIE',
      codeAgence: 'AG-IDF-1',
      matriculeConseiller: 'C00009',
      regionCommerciale: 'IDF',
      primeInitiale: euros(70),
      encours: euros(70),
    },
  ];

  const periode = { moisDebut: '2026-01-01', moisFin: '2026-02-28' };

  // La production d'un conseiller n'existe pas dans la table d'encours, alimentée au
  // grain de l'agence: elle se lit dans ses contrats.
  it('agrège un objectif de conseiller depuis les contrats', () => {
    expect(
      agregerRealise({
        objectif: {
          ...periode,
          id: 'x',
          niveau: 'CONSEILLER',
          indicateur: 'COLLECTE_NETTE',
          canalDistribution: 'SALARIE',
          matriculeConseiller: 'C00008',
        },
        encours,
        contrats,
      }),
    ).toBe(80);
  });

  it("agrège un objectif d'agence depuis les encours, et ignore l'autre canal", () => {
    expect(
      agregerRealise({
        objectif: {
          ...periode,
          id: 'x',
          niveau: 'AGENCE',
          indicateur: 'COLLECTE_NETTE',
          canalDistribution: 'SALARIE',
          codeAgence: 'AG-IDF-1',
        },
        encours,
        contrats,
      }),
    ).toBe(200);
  });

  // Un encours est un stock: la somme des mois n'aurait aucun sens.
  it('prend la dernière photo de la période pour un objectif d’encours', () => {
    expect(
      agregerRealise({
        objectif: {
          ...periode,
          id: 'x',
          niveau: 'AGENCE',
          indicateur: 'ENCOURS',
          canalDistribution: 'SALARIE',
          codeAgence: 'AG-IDF-1',
        },
        encours,
        contrats,
      }),
    ).toBe(1_200);
  });

  it('ne retient rien quand le périmètre du niveau est vide', () => {
    expect(
      agregerRealise({
        objectif: {
          ...periode,
          id: 'x',
          niveau: 'CONSEILLER',
          indicateur: 'COLLECTE_NETTE',
          matriculeConseiller: null,
        },
        encours,
        contrats,
      }),
    ).toBe(0);
  });

  it('agrège tous canaux confondus au niveau réseau', () => {
    expect(
      agregerRealise({
        objectif: {
          ...periode,
          id: 'x',
          niveau: 'RESEAU',
          indicateur: 'COLLECTE_BRUTE',
          canalDistribution: 'TOUS',
        },
        encours,
        contrats,
      }),
    ).toBe(1_299);
  });
});

describe('rémunération variable', () => {
  it('pondère les taux et traite un poids absent comme un poids de 1', () => {
    expect(
      tauxPondere([
        { tauxAtteinte: 100, poidsVariable: 3 },
        { tauxAtteinte: 60, poidsVariable: 1 },
      ]),
    ).toBe(90);
    expect(
      tauxPondere([{ tauxAtteinte: 100 }, { tauxAtteinte: 50 }]),
    ).toBe(75);
  });

  it('ne verse rien sous le seuil de déclenchement', () => {
    expect(
      montantVariable({ taux: 79.9, base: 10_000, seuil: 80, plafond: 150 }),
    ).toBe(0);
    expect(
      montantVariable({ taux: 80, base: 10_000, seuil: 80, plafond: 150 }),
    ).toBe(8_000);
  });

  it('plafonne un exercice exceptionnel', () => {
    expect(
      montantVariable({ taux: 220, base: 10_000, seuil: 80, plafond: 150 }),
    ).toBe(15_000);
  });
});
