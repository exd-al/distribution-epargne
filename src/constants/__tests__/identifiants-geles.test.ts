import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';

import { buildOptions } from '../build-options';
import {
  buildFiltreCabinet,
  buildViewFields,
  buildViewGroups,
} from '../build-view-fields';

// Un universalIdentifier appartient à l'application et doit rester stable pour toujours:
// s'il change, le serveur voit l'ancienne entité comme supprimée et la nouvelle comme
// créée, ce qui pour un objet veut dire dropper la table et toutes ses lignes. Ce test
// est le seul rempart avant qu'un `twenty apply` ne le fasse.
//
// Une ligne ajoutée à l'instantané est normale. Une ligne MODIFIÉE ou SUPPRIMÉE doit être
// examinée: c'est soit une perte de données à venir, soit une réutilisation d'identifiant.

const RACINE = join(__dirname, '..', '..');
const MOTIF_UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;

const fichiersSource = (repertoire: string): string[] =>
  readdirSync(repertoire).flatMap((entree) => {
    const chemin = join(repertoire, entree);

    if (statSync(chemin).isDirectory()) {
      return entree === '__tests__' ? [] : fichiersSource(chemin);
    }

    return chemin.endsWith('.ts') && !chemin.endsWith('.test.ts') ? [chemin] : [];
  });

const identifiantsLitteraux = () =>
  fichiersSource(RACINE)
    .flatMap((chemin) =>
      (readFileSync(chemin, 'utf8').match(MOTIF_UUID) ?? []).map(
        (identifiant) => ({ identifiant, fichier: relative(RACINE, chemin) }),
      ),
    )
    .sort((a, b) => a.identifiant.localeCompare(b.identifiant));

describe('identifiants universels', () => {
  it('ne réutilise jamais un identifiant', () => {
    const parIdentifiant = new Map<string, string[]>();

    for (const { identifiant, fichier } of identifiantsLitteraux()) {
      parIdentifiant.set(identifiant, [
        ...(parIdentifiant.get(identifiant) ?? []),
        fichier,
      ]);
    }

    const doublons = [...parIdentifiant.entries()].filter(
      ([, fichiers]) => fichiers.length > 1,
    );

    expect(doublons).toEqual([]);
  });

  it('reste identique à la version gelée', () => {
    const gel = identifiantsLitteraux().map(
      ({ identifiant, fichier }) => `${identifiant}  ${fichier}`,
    );

    expect(gel).toMatchSnapshot();
  });
});

// Les identifiants dérivés ne sont pas des littéraux: ils sont recalculés à chaque build
// à partir de l'identifiant porteur. Changer une de ces formules re-clé silencieusement
// toutes les options et tous les champs de vue de l'application.
describe('formules de dérivation', () => {
  it('dérive les options depuis le champ porteur', () => {
    expect(
      buildOptions('ca1ac0c0-0000-4000-8000-000000000002', [
        { value: 'OR', label: 'Or', color: 'yellow' },
        { value: 'ARGENT', label: 'Argent', color: 'gray' },
      ]).map((option) => option.id),
    ).toEqual([
      'ca1ac0c0-0002-4000-8000-000000000001',
      'ca1ac0c0-0002-4000-8000-000000000002',
    ]);
  });

  it('dérive les champs de vue depuis la vue porteuse', () => {
    expect(
      buildViewFields('ca1acf01-0001-4000-8000-000000000000', [
        { fieldMetadataUniversalIdentifier: 'ca1ac0c0-0000-4000-8000-000000000001' },
        { fieldMetadataUniversalIdentifier: 'ca1ac0c0-0000-4000-8000-000000000002' },
      ]).map((champ) => champ.universalIdentifier),
    ).toEqual([
      'ca1acf01-0001-4000-8000-000000000001',
      'ca1acf01-0001-4000-8000-000000000002',
    ]);
  });

  it('dérive le filtre cabinet et les groupes de vue sans collision', () => {
    const vue = 'ca1acf01-0001-4000-8000-000000000000';
    const filtre = buildFiltreCabinet(
      vue,
      'ca1ac0c0-0000-4000-8000-000000000001',
    ).universalIdentifier;
    const groupes = buildViewGroups(vue, ['ACTIF', 'DORMANT']).map(
      (groupe) => groupe.universalIdentifier,
    );

    expect(filtre).toBe('ca1acf01-0001-4000-b000-000000000001');
    expect(groupes).toEqual([
      'ca1acf01-0001-4000-9000-000000000001',
      'ca1acf01-0001-4000-9000-000000000002',
    ]);
    expect(new Set([filtre, ...groupes]).size).toBe(3);
  });
});
