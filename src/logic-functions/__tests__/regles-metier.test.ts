import { describe, expect, it } from 'vitest';

import { statutAttendu } from '../alerte-conformite';
import { calculerStatutActivite } from '../recalcul-statut-activite';
import { nombreDepuisVariable } from '../utils/variables-application';

const AUJOURDHUI = new Date('2026-08-02T00:00:00.000Z');

const dans = (jours: number): string =>
  new Date(AUJOURDHUI.getTime() + jours * 86_400_000).toISOString().slice(0, 10);

describe('statut de conformité', () => {
  it('expire une pièce dont la date est passée', () => {
    expect(statutAttendu(dans(-1), AUJOURDHUI, 60)).toBe('EXPIREE');
  });

  it('alerte au jour du préavis, pas le lendemain', () => {
    expect(statutAttendu(dans(60), AUJOURDHUI, 60)).toBe('A_RENOUVELER');
    expect(statutAttendu(dans(61), AUJOURDHUI, 60)).toBe('VALIDE');
  });

  it("traite le jour de l'expiration comme encore valide", () => {
    expect(statutAttendu(dans(0), AUJOURDHUI, 60)).toBe('A_RENOUVELER');
  });
});

describe("statut d'activité du cabinet", () => {
  const cabinet = {
    statutActuel: 'ACTIF',
    collecte12Mois: 500_000,
    joursDepuisContact: 10,
    seuilDormanceJours: 90,
  };

  it('laisse en agrément un cabinet qui n\'a pas encore produit', () => {
    expect(
      calculerStatutActivite({
        ...cabinet,
        statutActuel: 'EN_AGREMENT',
        collecte12Mois: 0,
      }),
    ).toBe('EN_AGREMENT');
  });

  it("fait sortir de l'agrément dès la première production", () => {
    expect(
      calculerStatutActivite({ ...cabinet, statutActuel: 'EN_AGREMENT' }),
    ).toBe('ACTIF');
  });

  it('bascule en décollecte dès que le solde douze mois est négatif', () => {
    expect(calculerStatutActivite({ ...cabinet, collecte12Mois: -1 })).toBe(
      'DECOLLECTE',
    );
  });

  it('bascule en dormant au-delà du seuil, pas au seuil', () => {
    expect(
      calculerStatutActivite({ ...cabinet, joursDepuisContact: 90 }),
    ).toBe('ACTIF');
    expect(
      calculerStatutActivite({ ...cabinet, joursDepuisContact: 91 }),
    ).toBe('DORMANT');
  });

  it('respecte un seuil de dormance réglé par variable', () => {
    expect(
      calculerStatutActivite({
        ...cabinet,
        joursDepuisContact: 45,
        seuilDormanceJours: 30,
      }),
    ).toBe('DORMANT');
  });

  it('traite un cabinet sans date de contact comme dormant', () => {
    expect(
      calculerStatutActivite({
        ...cabinet,
        joursDepuisContact: Number.POSITIVE_INFINITY,
      }),
    ).toBe('DORMANT');
  });
});

describe('variables d\'application', () => {
  it('retombe sur le défaut quand la variable est absente ou illisible', () => {
    delete process.env.SEUIL_TEST;
    expect(nombreDepuisVariable('SEUIL_TEST', 90)).toBe(90);

    process.env.SEUIL_TEST = '';
    expect(nombreDepuisVariable('SEUIL_TEST', 90)).toBe(90);

    process.env.SEUIL_TEST = 'quatre-vingt-dix';
    expect(nombreDepuisVariable('SEUIL_TEST', 90)).toBe(90);
  });

  // Les variables d'application sont injectées en chaîne quel que soit leur type déclaré.
  it('lit une valeur numérique transmise en chaîne', () => {
    process.env.SEUIL_TEST = '30';
    expect(nombreDepuisVariable('SEUIL_TEST', 90)).toBe(30);
  });
});
