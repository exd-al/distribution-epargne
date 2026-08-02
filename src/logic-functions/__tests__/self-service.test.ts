import { describe, expect, it } from 'vitest';

import { objetRelance } from '../alerte-conformite';
import { libelleRetrocession } from '../ingest-retrocessions';
import { suiteAValidation } from '../on-demande-validee';
import { inspecteurDeLaRegion } from '../on-demande-soumise';
import {
  construirePayloadDemande,
  referenceDemande,
} from '../soumettre-demande';
import { dateEcheanceSla, referenceSollicitation } from '../soumettre-sollicitation';
import { doitMarquerHorsSla } from '../suivi-sla-sollicitations';
import {
  normaliserNumeroOrias,
  referenceDeterministe,
} from '../utils/reference-publique';

const DEMANDE = {
  raisonSociale: 'Cabinet Dupont Patrimoine',
  numeroOrias: '07 012 345',
  emailContact: 'contact@dupont-patrimoine.fr',
  typeDemande: 'AGREMENT' as const,
};

describe('numéro ORIAS', () => {
  it('ignore la ponctuation et la casse de saisie', () => {
    expect(normaliserNumeroOrias('07 012 345')).toBe('07012345');
    expect(normaliserNumeroOrias('orias-07.012.345')).toBe('ORIAS07012345');
  });

  it("traite une saisie vide comme une absence d'immatriculation", () => {
    expect(normaliserNumeroOrias('   ')).toBeNull();
    expect(normaliserNumeroOrias(undefined)).toBeNull();
  });
});

describe('référence déterministe', () => {
  it('redonne la même référence pour la même charge utile', () => {
    expect(referenceDemande(DEMANDE)).toBe(referenceDemande({ ...DEMANDE }));
  });

  // C'est toute la valeur de la clé: un internaute qui renvoie le formulaire ne crée pas
  // une deuxième demande, alors qu'un horodatage dans la clé en créerait une par envoi.
  it("ne dépend pas de l'horodatage ni de la mise en forme de la saisie", () => {
    expect(referenceDemande(DEMANDE)).toBe(
      referenceDemande({ ...DEMANDE, numeroOrias: '07.012.345' }),
    );
  });

  it('sépare deux charges utiles différentes', () => {
    expect(referenceDemande(DEMANDE)).not.toBe(
      referenceDemande({ ...DEMANDE, typeDemande: 'CONVENTION' }),
    );
    expect(
      referenceSollicitation({
        numeroOrias: '07012345',
        objet: 'Documentation PER',
        message: 'Merci de me transmettre la plaquette.',
      }),
    ).not.toBe(
      referenceSollicitation({
        numeroOrias: '07012345',
        objet: 'Documentation SCPI',
        message: 'Merci de me transmettre la plaquette.',
      }),
    );
  });

  it('préfixe la référence par le type de dépôt', () => {
    expect(referenceDemande(DEMANDE).startsWith('DEM-')).toBe(true);
    expect(
      referenceDeterministe({ prefixe: 'SOL', parties: ['a'] }).startsWith(
        'SOL-',
      ),
    ).toBe(true);
  });
});

describe('charge utile de la demande publique', () => {
  const payload = construirePayloadDemande({
    entree: DEMANDE,
    reference: 'DEM-0000000000000000',
    cabinetId: null,
    dateSoumission: '2026-03-01T09:00:00.000Z',
  });

  it("n'invente pas de cabinet et normalise l'ORIAS", () => {
    expect(payload.cabinetId).toBeNull();
    expect(payload.numeroOrias).toBe('07012345');
  });

  it('conserve la charge utile d’origine et le statut d’entrée', () => {
    expect(payload.statut).toBe('RECUE');
    expect(payload.sourceDemande).toBe('FORMULAIRE_PUBLIC');
    expect(payload.donneesBrutes).toMatchObject({
      raisonSociale: DEMANDE.raisonSociale,
    });
  });
});

describe('affectation à un inspecteur', () => {
  const membres = [
    { id: 'membre-1', perimetreRegions: ['IDF', 'NORD_OUEST'] },
    { id: 'membre-2', perimetreRegions: ['AURA'] },
    { id: 'membre-3', perimetreRegions: null },
  ];

  it('affecte quand un seul périmètre couvre la région', () => {
    expect(inspecteurDeLaRegion(membres, 'AURA')).toBe('membre-2');
  });

  it('laisse non affecté quand personne ou plusieurs couvrent la région', () => {
    expect(inspecteurDeLaRegion(membres, 'MEDITERRANEE')).toBeNull();
    expect(
      inspecteurDeLaRegion(
        [...membres, { id: 'membre-4', perimetreRegions: ['AURA'] }],
        'AURA',
      ),
    ).toBeNull();
    expect(inspecteurDeLaRegion(membres, null)).toBeNull();
  });
});

describe('suite donnée à une validation', () => {
  it('crée la convention pour un agrément et une demande de convention', () => {
    expect(suiteAValidation({ typeDemande: 'AGREMENT' })).toBe('CONVENTION');
    expect(suiteAValidation({ typeDemande: 'CONVENTION' })).toBe('CONVENTION');
  });

  it("crée l'habilitation pour une demande d'habilitation produit", () => {
    expect(suiteAValidation({ typeDemande: 'HABILITATION_PRODUIT' })).toBe(
      'HABILITATION',
    );
  });

  // Rejouabilité: la relation déjà renseignée est la preuve que le travail a été fait.
  it('ne recrée rien quand la relation est déjà renseignée', () => {
    expect(
      suiteAValidation({
        typeDemande: 'AGREMENT',
        conventionIssueId: 'convention-1',
      }),
    ).toBe('AUCUNE');
    expect(
      suiteAValidation({
        typeDemande: 'HABILITATION_PRODUIT',
        habilitationIssueId: 'habilitation-1',
      }),
    ).toBe('AUCUNE');
  });

  it('ne fabrique rien pour les demandes sans contrepartie contractuelle', () => {
    expect(suiteAValidation({ typeDemande: 'MODIFICATION_COORDONNEES' })).toBe(
      'AUCUNE',
    );
    expect(suiteAValidation({ typeDemande: null })).toBe('AUCUNE');
  });
});

describe('décision hors SLA', () => {
  const maintenant = new Date('2026-03-10T07:00:00.000Z');

  it("marque une sollicitation ouverte dont l'échéance est passée", () => {
    expect(
      doitMarquerHorsSla(
        { id: 's1', statut: 'OUVERTE', dateEcheance: '2026-03-09T12:00:00.000Z' },
        maintenant,
      ),
    ).toBe(true);
  });

  it('ne marque pas ce qui est résolu, déjà marqué ou encore dans les temps', () => {
    expect(
      doitMarquerHorsSla(
        { id: 's2', statut: 'RESOLUE', dateEcheance: '2026-03-01T12:00:00.000Z' },
        maintenant,
      ),
    ).toBe(false);
    expect(
      doitMarquerHorsSla(
        {
          id: 's3',
          statut: 'OUVERTE',
          dateEcheance: '2026-03-01T12:00:00.000Z',
          horsSla: true,
        },
        maintenant,
      ),
    ).toBe(false);
    expect(
      doitMarquerHorsSla(
        { id: 's4', statut: 'EN_COURS', dateEcheance: '2026-03-11T12:00:00.000Z' },
        maintenant,
      ),
    ).toBe(false);
    expect(
      doitMarquerHorsSla({ id: 's5', statut: 'OUVERTE' }, maintenant),
    ).toBe(false);
  });

  it("calcule l'échéance à partir du délai en heures", () => {
    expect(dateEcheanceSla(new Date('2026-03-10T07:00:00.000Z'), 48)).toBe(
      '2026-03-12T07:00:00.000Z',
    );
  });
});

describe('libellés dérivés', () => {
  it('compose le libellé de rétrocession sans laisser de séparateur orphelin', () => {
    expect(
      libelleRetrocession({ cabinet: 'Cabinet X', mois: '2026-03-01' }),
    ).toBe('Cabinet X - 2026-03');
    expect(
      libelleRetrocession({
        cabinet: 'Cabinet X',
        mois: '2026-03-01',
        produit: 'PER Horizon',
      }),
    ).toBe('Cabinet X - 2026-03 - PER Horizon');
  });

  it("dédoublonne la relance par son objet, unique par pièce", () => {
    expect(objetRelance('ORIAS 2026')).not.toBe(objetRelance('RC Pro 2026'));
    expect(objetRelance(null)).toBe(
      'Renouvellement à préparer - pièce de conformité',
    );
  });
});
