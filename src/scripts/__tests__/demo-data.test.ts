import { describe, expect, it } from 'vitest';

import {
  NOMBRE_CABINETS,
  buildCampagnes,
  buildDemandes,
  buildRetrocessions,
  buildSollicitations,
  buildAgences,
  buildClientsFinaux,
  buildCollaborateurs,
  buildContratsSalaries,
  buildEncoursSalaries,
  buildEntretiens,
  buildOpportunitesSalariees,
  conseillersSalaries,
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

describe('réseau salarié', () => {
  const agences = buildAgences();
  const collaborateurs = buildCollaborateurs(agences);
  const clients = buildClientsFinaux(collaborateurs, agences);
  const mois = buildMois(REFERENCE);

  it('est déterministe', () => {
    expect(buildAgences()).toEqual(agences);
    expect(buildCollaborateurs(buildAgences())).toEqual(collaborateurs);
    expect(buildClientsFinaux(collaborateurs, agences)).toEqual(clients);
  });

  it('couvre les six régions et hiérarchise le réseau', () => {
    expect(new Set(agences.map((agence) => agence.region)).size).toBe(6);
    expect(
      collaborateurs.filter((c) => c.fonction === 'DIRECTEUR_REGIONAL'),
    ).toHaveLength(6);
    expect(
      collaborateurs.filter((c) => c.fonction === 'RESPONSABLE_AGENCE'),
    ).toHaveLength(agences.length);
    expect(conseillersSalaries(collaborateurs)).toHaveLength(90);
  });

  it("pose les codes de cloisonnement sur chaque client, sans en oublier", () => {
    for (const client of clients) {
      expect(client.matriculeConseiller).not.toBe('');
      expect(client.codeAgence).not.toBe('');
      expect(client.region).toBeTruthy();
    }
  });

  it("produit une ligne d'encours par agence et par mois", () => {
    const lignes = buildEncoursSalaries(agences, collaborateurs, mois);
    const cles = lignes.map((ligne) => `${ligne.codeAgence}|${ligne.mois.premierJour}`);

    expect(lignes).toHaveLength(agences.length * mois.length);
    expect(new Set(cles).size).toBe(cles.length);
  });

  // Sans écart de performance, le classement des conseillers et le futur suivi des
  // objectifs sont plats: la démonstration ne montre rien.
  it('étale la production entre les conseillers', () => {
    const performances = conseillersSalaries(collaborateurs).map((c) => c.performance);

    expect(Math.min(...performances)).toBeLessThan(0.75);
    expect(Math.max(...performances)).toBeGreaterThan(1.25);
    expect(performances.every((valeur) => valeur > 0)).toBe(true);
  });

  it('laisse des clients sans contact récent pour alimenter la relance', () => {
    expect(
      clients.filter((client) => client.joursDepuisDernierEntretien > 180).length,
    ).toBeGreaterThanOrEqual(10);
  });

  it("n'attribue jamais deux fois la même clé sur le réseau salarié", () => {
    const cles = [
      ...agences.map((e) => e.key),
      ...collaborateurs.map((e) => e.key),
      ...clients.map((e) => e.key),
      ...buildEntretiens(clients, REFERENCE).map((e) => e.key),
      ...buildContratsSalaries(clients, REFERENCE).map((e) => e.key),
      ...buildOpportunitesSalariees(clients, REFERENCE).map((e) => e.key),
      ...buildEncoursSalaries(agences, collaborateurs, mois).map((e) => e.key),
    ];

    expect(new Set(cles).size).toBe(cles.length);
  });
});

describe('self-service CGP', () => {
  const cabinets = buildCabinets();
  const mois = buildMois(REFERENCE);
  const campagnes = buildCampagnes(REFERENCE);
  const demandes = buildDemandes(cabinets);
  const sollicitations = buildSollicitations(cabinets, campagnes);
  const retrocessions = buildRetrocessions(buildEncours(cabinets, mois), cabinets);

  // Le kanban d'instruction est la démonstration centrale de l'incrément: une colonne
  // vide se voit immédiatement.
  it('couvre les sept statuts de demande', () => {
    expect(new Set(demandes.map((demande) => demande.statut)).size).toBe(7);
  });

  it("laisse sans cabinet les demandes d'agrément, qui viennent d'inconnus", () => {
    const agrements = demandes.filter((demande) => demande.typeDemande === 'AGREMENT');

    expect(agrements.length).toBeGreaterThan(0);
    expect(agrements.every((demande) => demande.cabinetKey === null)).toBe(true);
    expect(
      agrements.every((demande) => demande.sourceDemande === 'FORMULAIRE_PUBLIC'),
    ).toBe(true);
  });

  it('ne date une décision que sur une demande décidée, et jamais avant sa soumission', () => {
    demandes.forEach((demande) => {
      const decidee = ['VALIDEE', 'REFUSEE', 'ANNULEE', 'CLOTUREE'].includes(
        demande.statut,
      );

      expect(demande.joursDepuisDecision === null).toBe(!decidee);

      if (demande.joursDepuisDecision !== null) {
        expect(demande.joursDepuisDecision).toBeLessThanOrEqual(
          demande.joursDepuisSoumission,
        );
      }
    });
  });

  it('alimente la vue hors SLA sans y verser les sollicitations résolues', () => {
    const horsSla = sollicitations.filter((sollicitation) => sollicitation.horsSla);

    expect(horsSla.length).toBeGreaterThanOrEqual(10);
    expect(
      horsSla.every(
        (sollicitation) =>
          sollicitation.statut !== 'RESOLUE' && sollicitation.statut !== 'CLOTUREE',
      ),
    ).toBe(true);
  });

  it("ne rattache une campagne qu'à une inscription à un événement", () => {
    sollicitations.forEach((sollicitation) => {
      expect(sollicitation.campagneKey !== null).toBe(
        sollicitation.typeSollicitation === 'INSCRIPTION_EVENEMENT',
      );
    });
  });

  // La rétrocession est dérivée de l'encours du mois: si les deux divergeaient, la
  // démonstration ne tiendrait pas face à quelqu'un qui recalcule.
  it("assoit chaque rétrocession sur l'encours de fin de mois du même cabinet", () => {
    const encours = buildEncours(cabinets, mois);

    expect(retrocessions.length).toBe(encours.length);
    retrocessions.forEach((retrocession, index) => {
      expect(retrocession.assiette).toBe(encours[index].encoursFinMois);
      expect(retrocession.montantNet).toBeLessThanOrEqual(retrocession.montantBrut);
      expect(retrocession.montantNet).toBeGreaterThanOrEqual(0);
    });
  });

  it('laisse un mois à payer et suspend les cabinets en décollecte', () => {
    const statuts = new Set(retrocessions.map((retrocession) => retrocession.statut));

    expect(statuts.has('A_PAYER')).toBe(true);
    expect(statuts.has('PAYEE')).toBe(true);
    expect(statuts.has('SUSPENDUE')).toBe(true);
  });

  // Le siège partenaire de la démonstration porte le cabinet d'indice 1. Sans matière
  // rattachée à ce cabinet, l'espace CGP et les vues « Mes ... » s'ouvrent vides.
  it('donne de la matière au cabinet qui porte le siège partenaire', () => {
    const cabinetPartenaire = cabinets[1].key;

    expect(
      demandes.filter((demande) => demande.cabinetKey === cabinetPartenaire).length,
    ).toBeGreaterThanOrEqual(4);
    expect(
      sollicitations.filter(
        (sollicitation) => sollicitation.cabinetKey === cabinetPartenaire,
      ).length,
    ).toBeGreaterThanOrEqual(10);
    expect(
      retrocessions.filter(
        (retrocession) => retrocession.cabinetKey === cabinetPartenaire,
      ).length,
    ).toBeGreaterThanOrEqual(12);
  });

  it('remplit le message rendu au cabinet sur les demandes en attente de complément', () => {
    demandes
      .filter((demande) => demande.statut === 'COMPLEMENT_REQUIS')
      .forEach((demande) => {
        expect(demande.messageAuCabinet.length).toBeGreaterThan(0);
      });
  });

  it("n'attribue jamais deux fois la même clé ni la même référence", () => {
    const cles = [
      ...demandes.map((e) => e.key),
      ...sollicitations.map((e) => e.key),
      ...retrocessions.map((e) => e.key),
    ];
    const references = [
      ...demandes.map((e) => e.reference),
      ...sollicitations.map((e) => e.reference),
    ];

    expect(new Set(cles).size).toBe(cles.length);
    expect(new Set(references).size).toBe(references.length);
  });
});
