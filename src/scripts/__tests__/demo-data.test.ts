import { describe, expect, it } from 'vitest';

import {
  NOMBRE_CABINETS,
  NOMBRE_MOIS_HISTORIQUE,
  buildCabinets,
  buildConseillers,
  buildContrats,
  buildEncours,
  buildHabilitations,
  buildMois,
  buildVisites,
  createRandom,
  euros,
  stableId,
} from '../demo-data';

const REFERENCE = new Date('2026-08-01T00:00:00.000Z');

// Le seed écrit en upsert sur des identifiants dérivés d'une clé naturelle. Si stableId
// changeait de formule, chaque exécution créerait des doublons au lieu de mettre à jour,
// et les URLs de DEMO.md tomberaient sur des enregistrements disparus.
describe('stableId', () => {
  // Ces deux valeurs sont figées ailleurs que dans le code: la première est l'URL du
  // cabinet du portail partenaire dans DEMO.md. Le déroulé de démonstration tombe sur un
  // 404 si la formule change.
  it('produit un UUID figé pour une clé donnée', () => {
    expect(stableId('cabinet-1')).toBe('f6c03039-b27b-4e9a-84ce-7aeb97aa036d');
    expect(stableId('produit-AV-PGA')).toBe(
      '15e655e9-c602-484b-86a3-4624d24b642b',
    );
  });

  it('donne des identifiants distincts pour des clés distinctes', () => {
    expect(stableId('a')).not.toBe(stableId('b'));
  });
});

describe('createRandom', () => {
  it('rejoue exactement la même suite pour une graine donnée', () => {
    const premier = Array.from({ length: 5 }, createRandom(42));
    const second = Array.from({ length: 5 }, createRandom(42));

    expect(premier).toEqual(second);
    expect(Array.from({ length: 5 }, createRandom(43))).not.toEqual(premier);
  });
});

describe('euros', () => {
  it('convertit en micros entiers', () => {
    expect(euros(1234)).toEqual({ amountMicros: 1_234_000_000, currencyCode: 'EUR' });
  });
});

describe('générateurs', () => {
  it('sont déterministes: deux appels donnent le même jeu', () => {
    expect(buildCabinets()).toEqual(buildCabinets());
    expect(buildConseillers(buildCabinets())).toEqual(
      buildConseillers(buildCabinets()),
    );
  });

  it('produit le volume annoncé dans le README', () => {
    expect(buildCabinets()).toHaveLength(NOMBRE_CABINETS);
    expect(buildMois(REFERENCE)).toHaveLength(NOMBRE_MOIS_HISTORIQUE);
  });

  it("n'attribue jamais deux fois la même clé, toutes entités confondues", () => {
    const cabinets = buildCabinets();
    const conseillers = buildConseillers(cabinets);
    const mois = buildMois(REFERENCE);

    const cles = [
      ...cabinets.map((entite) => entite.key),
      ...conseillers.map((entite) => entite.key),
      ...buildEncours(cabinets, mois).map((entite) => entite.key),
      ...buildContrats(cabinets, conseillers, REFERENCE).map(
        (entite) => entite.key,
      ),
      ...buildHabilitations(cabinets, conseillers, REFERENCE).map(
        (entite) => entite.key,
      ),
      ...buildVisites(cabinets, conseillers, REFERENCE).map(
        (entite) => entite.key,
      ),
    ];

    expect(new Set(cles).size).toBe(cles.length);
    expect(new Set(cles.map(stableId)).size).toBe(cles.length);
  });

  it("produit exactement une ligne d'encours par cabinet et par mois", () => {
    const cabinets = buildCabinets();
    const mois = buildMois(REFERENCE);
    const cles = buildEncours(cabinets, mois).map(
      (ligne) => `${ligne.cabinetKey}|${ligne.mois.premierJour}`,
    );

    expect(cles.length).toBeGreaterThan(0);
    expect(new Set(cles).size).toBe(cles.length);
  });
});
