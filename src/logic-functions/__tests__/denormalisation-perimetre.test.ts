import { describe, expect, it } from 'vitest';

import { perimetreContratCgp } from '../denormaliser-contrat';
import { dateDernierEntretienAEcrire } from '../denormaliser-entretien';
import {
  ecartMembre,
  projectionMembre,
} from '../sync-collaborateur-utilisateur';
import {
  type Perimetre,
  combinerPerimetre,
  ecartADenormaliser,
  texteOuNull,
} from '../utils/resoudre-perimetre';

const PERIMETRE: Perimetre = {
  codeAgence: 'A075',
  matriculeConseiller: 'M12345',
  regionCommerciale: 'IDF',
};

describe('résolution du périmètre', () => {
  it('traite une chaîne vide comme une absence de valeur', () => {
    expect(texteOuNull('   ')).toBeNull();
    expect(texteOuNull(undefined)).toBeNull();
    expect(texteOuNull(' A075 ')).toBe('A075');
  });

  it('reprend le code agence et la région portés par le collaborateur', () => {
    expect(
      combinerPerimetre({
        collaborateur: {
          matricule: 'M12345',
          codeAgence: 'A075',
          regionCommerciale: 'IDF',
        },
        agence: { codeAgence: 'A999', regionCommerciale: 'AURA' },
      }),
    ).toEqual(PERIMETRE);
  });

  it("complète par l'agence ce que le collaborateur ne porte pas", () => {
    expect(
      combinerPerimetre({
        collaborateur: { matricule: 'M12345' },
        agence: { codeAgence: 'A075', regionCommerciale: 'IDF' },
      }),
    ).toEqual(PERIMETRE);
  });

  it("résout le périmètre d'une ligne rattachée à une agence sans conseiller", () => {
    expect(
      combinerPerimetre({
        agence: { codeAgence: 'A075', regionCommerciale: 'IDF' },
      }),
    ).toEqual({
      codeAgence: 'A075',
      matriculeConseiller: null,
      regionCommerciale: 'IDF',
    });
  });

  it('renvoie un périmètre vide quand aucune relation ne renseigne', () => {
    expect(combinerPerimetre({})).toEqual({
      codeAgence: null,
      matriculeConseiller: null,
      regionCommerciale: null,
    });
  });
});

describe("écart à écrire", () => {
  // Sans ce null, l'écriture réémet un événement de mise à jour qui redéclenche la même
  // fonction sur un joker `objet.*`: c'est la boucle que l'idempotence évite.
  it("n'écrit rien quand la ligne porte déjà le périmètre", () => {
    expect(
      ecartADenormaliser<Perimetre>({ actuel: PERIMETRE, cible: PERIMETRE }),
    ).toBeNull();
  });

  it('ne propose que les champs qui divergent', () => {
    expect(
      ecartADenormaliser<Perimetre>({
        actuel: { ...PERIMETRE, codeAgence: 'A013' },
        cible: PERIMETRE,
      }),
    ).toEqual({ codeAgence: 'A075' });
  });

  it('assimile une chaîne vide à une valeur absente', () => {
    expect(
      ecartADenormaliser<Perimetre>({
        actuel: { ...PERIMETRE, matriculeConseiller: '' },
        cible: { ...PERIMETRE, matriculeConseiller: null },
      }),
    ).toBeNull();
  });

  // Un matricule laissé en place après réaffectation garderait la ligne visible de
  // l'ancien conseiller.
  it('efface un code devenu faux dès que le reste du périmètre est connu', () => {
    expect(
      ecartADenormaliser<Perimetre>({
        actuel: PERIMETRE,
        cible: { ...PERIMETRE, matriculeConseiller: null },
      }),
    ).toEqual({ matriculeConseiller: null });
  });

  // Un contrat CGP n'a pas de conseiller salarié: l'absence de relation n'apprend rien.
  it("n'écrase rien quand la cible est entièrement vide", () => {
    expect(
      ecartADenormaliser<Perimetre>({
        actuel: PERIMETRE,
        cible: {
          codeAgence: null,
          matriculeConseiller: null,
          regionCommerciale: null,
        },
      }),
    ).toBeNull();
  });
});

describe('périmètre du contrat CGP', () => {
  it('reprend la région et les deux relations nominatives du cabinet', () => {
    expect(
      perimetreContratCgp({
        regionCommerciale: 'AURA',
        inspecteurRegionalId: 'insp-1',
        partenaireUserId: 'part-1',
      }),
    ).toEqual({
      regionCommerciale: 'AURA',
      inspecteurId: 'insp-1',
      partenaireUserId: 'part-1',
    });
  });

  it('reste vide sans cabinet apporteur, donc sans écriture', () => {
    const cible = perimetreContratCgp(null);

    expect(
      ecartADenormaliser<typeof cible>({
        actuel: { regionCommerciale: 'AURA' },
        cible,
      }),
    ).toBeNull();
  });
});

describe('date de dernier entretien', () => {
  it('remonte une date plus récente', () => {
    expect(dateDernierEntretienAEcrire('2026-01-10', '2026-03-05T14:00:00Z')).toBe(
      '2026-03-05',
    );
  });

  // Un compte rendu saisi en retard fausserait la détection des clients sans contact.
  it('ne fait jamais reculer la date', () => {
    expect(
      dateDernierEntretienAEcrire('2026-03-05', '2026-01-10T14:00:00Z'),
    ).toBeNull();
  });

  it('ne réécrit pas la même date', () => {
    expect(
      dateDernierEntretienAEcrire('2026-03-05', '2026-03-05T09:00:00Z'),
    ).toBeNull();
  });

  it('pose la date sur un client qui n\'en a pas', () => {
    expect(dateDernierEntretienAEcrire(null, '2026-03-05T09:00:00Z')).toBe(
      '2026-03-05',
    );
  });

  it('ne fait rien sans date sur l\'entretien', () => {
    expect(dateDernierEntretienAEcrire('2026-03-05', null)).toBeNull();
  });
});

describe('projection du collaborateur sur le membre du workspace', () => {
  const collaborateur = {
    id: 'c1',
    matricule: 'M12345',
    codeAgence: 'A075',
    regionCommerciale: 'IDF',
  };

  it('projette la région en liste, comme attendu par le multi-select', () => {
    expect(projectionMembre(collaborateur)).toEqual({
      matriculeCollaborateur: 'M12345',
      codeAgence: 'A075',
      perimetreRegions: ['IDF'],
    });
  });

  // Une valeur absente des options du champ ciblé fait retirer le prédicat côté serveur,
  // donc ouvre l'accès au workspace entier.
  it('écarte une région inconnue du référentiel', () => {
    expect(
      projectionMembre({ ...collaborateur, regionCommerciale: 'CORSE' })
        .perimetreRegions,
    ).toBeNull();
  });

  it('ne propose rien quand le membre est déjà aligné', () => {
    expect(
      ecartMembre({
        actuel: {
          matriculeCollaborateur: 'M12345',
          codeAgence: 'A075',
          perimetreRegions: ['IDF'],
        },
        cible: projectionMembre(collaborateur),
      }),
    ).toBeNull();
  });

  it('corrige une agence périmée sur le membre', () => {
    expect(
      ecartMembre({
        actuel: {
          matriculeCollaborateur: 'M12345',
          codeAgence: 'A013',
          perimetreRegions: ['IDF'],
        },
        cible: projectionMembre(collaborateur),
      }),
    ).toEqual({ codeAgence: 'A075' });
  });

  // Vider le périmètre d'un membre ne le restreint pas, cela lui ouvre tout: on préfère
  // laisser en place ce qui restreint plutôt que d'effacer sur la foi d'une fiche vide.
  it('ne vide jamais un périmètre que la fiche ne renseigne pas', () => {
    expect(
      ecartMembre({
        actuel: {
          matriculeCollaborateur: 'M12345',
          codeAgence: 'A075',
          perimetreRegions: ['IDF'],
        },
        cible: projectionMembre({ id: 'c1' }),
      }),
    ).toBeNull();
  });

  it('pose le périmètre sur un membre qui n\'en a aucun', () => {
    expect(
      ecartMembre({ actuel: {}, cible: projectionMembre(collaborateur) }),
    ).toEqual({
      matriculeCollaborateur: 'M12345',
      codeAgence: 'A075',
      perimetreRegions: ['IDF'],
    });
  });
});
