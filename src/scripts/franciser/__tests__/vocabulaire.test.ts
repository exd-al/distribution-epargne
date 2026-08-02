import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { COMMANDES, OBJETS } from '../vocabulaire';

const SOURCE = readFileSync(
  fileURLToPath(new URL('../vocabulaire.ts', import.meta.url)),
  'utf8',
);

// Un littéral d'objet écrase silencieusement une clé dupliquée: la table paraîtrait
// complète alors qu'une traduction serait perdue. Seule la lecture de la source le voit.
const lireClesDeclarees = (nomTable: string): string[] => {
  const debut = SOURCE.indexOf(`export const ${nomTable}`);
  const fin = SOURCE.indexOf('\n};', debut);

  expect(debut).toBeGreaterThan(-1);
  expect(fin).toBeGreaterThan(debut);

  const corps = SOURCE.slice(debut, fin);
  const cles: string[] = [];

  for (const ligne of corps.split('\n')) {
    const correspondance = ligne.match(
      /^ {2}(?:'((?:[^']|\\')*)'|"([^"]*)"|([A-Za-z][A-Za-z0-9]*)):/,
    );

    if (correspondance) {
      cles.push(
        correspondance[1] ?? correspondance[2] ?? (correspondance[3] as string),
      );
    }
  }

  return cles;
};

const interpolations = (texte: string): Set<string> =>
  new Set(texte.match(/\$\{[^}]*\}/g) ?? []);

// Ces libellés sont reformulés de façon à se passer entièrement de l'interpolation, parce
// que le français rendu serait plus lourd que l'anglais ("Voir les Cabinets supprimés").
// Toute autre perte d'interpolation est une erreur de recopie.
const REFORMULATIONS_SANS_INTERPOLATION = new Set([
  'Navigate to next ${capitalize(objectMetadataItem.labelSingular)}',
  'Navigate to previous ${capitalize(objectMetadataItem.labelSingular)}',
  'See deleted ${capitalize(objectMetadataItem.labelPlural)}',
  'Hide deleted ${capitalize(objectMetadataItem.labelPlural)}',
]);

describe.each([['COMMANDES'], ['OBJETS']])('table %s', (nomTable) => {
  it('ne déclare aucune clé en double', () => {
    const cles = lireClesDeclarees(nomTable);
    const doublons = cles.filter((cle, index) => cles.indexOf(cle) !== index);

    expect(cles.length).toBeGreaterThan(0);
    expect(doublons).toEqual([]);
  });
});

describe('COMMANDES', () => {
  it('conserve les interpolations de la clé source dans la traduction', () => {
    for (const [source, traduction] of Object.entries(COMMANDES)) {
      if (REFORMULATIONS_SANS_INTERPOLATION.has(source)) {
        expect(interpolations(traduction.label).size).toBe(0);
        continue;
      }

      for (const interpolation of interpolations(source)) {
        expect(
          interpolations(traduction.label).has(interpolation),
          `${source}: interpolation ${interpolation} perdue`,
        ).toBe(true);
      }
    }
  });

  // Une interpolation absente de la clé source ne serait pas évaluable à l'affichage.
  it("n'introduit aucune interpolation absente de la clé source", () => {
    for (const [source, traduction] of Object.entries(COMMANDES)) {
      const attendues = interpolations(source);
      const produites = [
        ...interpolations(traduction.label),
        ...interpolations(traduction.shortLabel ?? ''),
      ];

      for (const interpolation of produites) {
        expect(
          attendues.has(interpolation),
          `${source}: interpolation ${interpolation} inventée`,
        ).toBe(true);
      }
    }
  });

  it('ne contient aucun libellé vide', () => {
    for (const [source, traduction] of Object.entries(COMMANDES)) {
      expect(traduction.label.trim(), `${source}: label vide`).not.toBe('');

      if (traduction.shortLabel !== undefined) {
        expect(
          traduction.shortLabel.trim(),
          `${source}: shortLabel vide`,
        ).not.toBe('');
      }
    }
  });
});

describe('OBJETS', () => {
  it('ne contient aucun libellé vide', () => {
    for (const [nom, francisation] of Object.entries(OBJETS)) {
      const libelles = [
        francisation.labelSingular,
        francisation.labelPlural,
        francisation.vue,
        ...Object.values(francisation.fields ?? {}),
      ];

      for (const libelle of libelles) {
        if (libelle !== undefined) {
          expect(libelle.trim(), `${nom}: libellé vide`).not.toBe('');
        }
      }
    }
  });
});
