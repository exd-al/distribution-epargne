// Jeu de données de démonstration entièrement fictif.
// Aucune donnée réelle Carac, Selencia ou d'un cabinet existant n'y figure.
// Le générateur est déterministe: deux exécutions produisent exactement les mêmes
// enregistrements, ce qui rend le seed rejouable et la démo reproductible.

import { createHash } from 'node:crypto';

import { REGIONS, type RegionValue } from 'src/constants/universal-identifiers';

// UUID v5-like dérivé d'une clé naturelle: l'identifiant d'un enregistrement ne
// change jamais, donc `upsert` met à jour au lieu de dupliquer.
export const stableId = (key: string): string => {
  const hash = createHash('sha1').update(`distribution-epargne:${key}`).digest('hex');

  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `4${hash.slice(13, 16)}`,
    `8${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join('-');
};

// Mulberry32: générateur pseudo-aléatoire déterministe.
export const createRandom = (seed: number) => {
  let state = seed;

  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const euros = (amount: number) => ({
  amountMicros: Math.round(amount) * 1_000_000,
  currencyCode: 'EUR',
});

const pick = <T>(random: () => number, items: readonly T[]): T =>
  items[Math.floor(random() * items.length)];

const between = (random: () => number, min: number, max: number) =>
  min + random() * (max - min);

const sansAccents = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export type CabinetSeed = {
  key: string;
  nom: string;
  ville: string;
  region: RegionValue;
  segment: 'OR' | 'ARGENT' | 'BRONZE' | 'PROSPECT';
  statutActivite: 'EN_AGREMENT' | 'ACTIF' | 'DORMANT' | 'DECOLLECTE';
  numeroOrias: string;
  domaine: string;
  encoursTotal: number;
  collecteYtd: number;
  joursDepuisDernierContact: number;
};

const VILLES: Record<RegionValue, readonly string[]> = {
  IDF: ['Paris', 'Neuilly-sur-Seine', 'Versailles', 'Boulogne-Billancourt', 'Saint-Germain-en-Laye'],
  NORD_OUEST: ['Rennes', 'Nantes', 'Rouen', 'Caen', 'Lille'],
  GRAND_EST: ['Strasbourg', 'Reims', 'Nancy', 'Dijon', 'Metz'],
  AURA: ['Lyon', 'Grenoble', 'Annecy', 'Clermont-Ferrand', 'Saint-Étienne'],
  SUD_OUEST: ['Bordeaux', 'Toulouse', 'Pau', 'La Rochelle', 'Limoges'],
  MEDITERRANEE: ['Marseille', 'Nice', 'Montpellier', 'Aix-en-Provence', 'Toulon'],
};

const RACINES_CABINET = [
  'Patrimoine',
  'Conseil',
  'Gestion',
  'Finance',
  'Stratégie',
  'Avenir',
  'Horizon',
  'Équilibre',
  'Boussole',
  'Méridien',
];

const PREFIXES_CABINET = [
  'Cabinet',
  'Groupe',
  'Alliance',
  'Atlas',
  'Vauban',
  'Solstice',
  'Novia',
  'Terra',
  'Kairos',
  'Amarante',
];

const PRENOMS = [
  'Camille', 'Julien', 'Sophie', 'Thomas', 'Élodie', 'Nicolas', 'Marion',
  'Laurent', 'Céline', 'Antoine', 'Aurélie', 'Guillaume', 'Nathalie',
  'Sébastien', 'Claire', 'Vincent', 'Émilie', 'Mathieu', 'Isabelle', 'Olivier',
];

const NOMS = [
  'Bernard', 'Moreau', 'Lefèvre', 'Girard', 'Rousseau', 'Fontaine', 'Chevalier',
  'Barbier', 'Renard', 'Marchand', 'Dumont', 'Leroy', 'Perrin', 'Vasseur',
  'Charpentier', 'Delaunay', 'Guillot', 'Berger', 'Colin', 'Maillard',
];

export const PRODUITS = [
  { code: 'AV-PGA', nom: 'Privilège Gestion Active', famille: 'ASSURANCE_VIE', gamme: 'Privilège', taux: 0.85 },
  { code: 'AV-PGA-C', nom: 'Privilège Gestion Active Capitalisation', famille: 'CAPITALISATION', gamme: 'Privilège', taux: 0.8 },
  { code: 'AV-PGA-PEA', nom: 'Privilège Capitalisation option PEA', famille: 'CAPITALISATION', gamme: 'Privilège', taux: 0.75 },
  { code: 'AV-DIGI', nom: 'Contrat digital multisupport', famille: 'ASSURANCE_VIE', gamme: 'Digital', taux: 0.7 },
  { code: 'PER-IND', nom: 'PER Individuel', famille: 'PER', gamme: 'Retraite', taux: 0.9 },
  { code: 'PER-PRO', nom: 'PER Travailleurs non salariés', famille: 'PER', gamme: 'Retraite', taux: 0.95 },
  { code: 'SCPI-ISR', nom: 'SCPI Générations ISR', famille: 'SCPI', gamme: 'Immobilier', taux: 1.2 },
  { code: 'AV-SOLI', nom: 'Contrat épargne solidaire', famille: 'ASSURANCE_VIE', gamme: 'Solidaire', taux: 0.6 },
] as const;

const SEGMENTS_PONDERES = [
  'OR', 'OR', 'ARGENT', 'ARGENT', 'ARGENT', 'BRONZE', 'BRONZE', 'BRONZE', 'BRONZE', 'PROSPECT',
] as const;

export const NOMBRE_CABINETS = 50;
export const NOMBRE_MOIS_HISTORIQUE = 18;

export const buildCabinets = (): CabinetSeed[] => {
  const random = createRandom(20260731);

  return Array.from({ length: NOMBRE_CABINETS }, (_, index) => {
    const region = REGIONS[index % REGIONS.length].value;
    const ville = pick(random, VILLES[region]);
    const nom = `${pick(random, PREFIXES_CABINET)} ${pick(random, RACINES_CABINET)}`;
    const suffixe = index < 26 ? String.fromCharCode(65 + index) : `${index}`;
    const nomComplet = `${nom} ${suffixe}`;
    const segment = SEGMENTS_PONDERES[index % SEGMENTS_PONDERES.length];

    // Distribution de Pareto: les cabinets Or portent l'essentiel de l'encours.
    const multiplicateur =
      segment === 'OR' ? 12 : segment === 'ARGENT' ? 4 : segment === 'BRONZE' ? 1.5 : 0.2;
    const encoursTotal = Math.round(between(random, 800_000, 3_500_000) * multiplicateur);

    // Un cabinet sur six est volontairement en sommeil ou en décollecte,
    // pour alimenter la vue "Cabinets à relancer".
    const cycle = index % 6;
    const statutActivite =
      segment === 'PROSPECT'
        ? 'EN_AGREMENT'
        : cycle === 0
          ? 'DORMANT'
          : cycle === 3
            ? 'DECOLLECTE'
            : 'ACTIF';

    const collecteYtd =
      statutActivite === 'DORMANT'
        ? 0
        : statutActivite === 'DECOLLECTE'
          ? -Math.round(between(random, 40_000, 260_000))
          : Math.round(between(random, 120_000, 900_000) * multiplicateur * 0.3);

    return {
      key: `cabinet-${index}`,
      nom: nomComplet,
      ville,
      region,
      segment,
      statutActivite,
      numeroOrias: `${(11000000 + index * 137).toString().padStart(8, '0')}`,
      domaine: `${sansAccents(nom).toLowerCase().replace(/[^a-z]/g, '')}-${suffixe.toLowerCase()}.fr`,
      encoursTotal,
      collecteYtd,
      joursDepuisDernierContact:
        statutActivite === 'DORMANT'
          ? Math.round(between(random, 120, 400))
          : Math.round(between(random, 3, 85)),
    };
  });
};

export type ConseillerSeed = {
  key: string;
  cabinetKey: string;
  prenom: string;
  nom: string;
  email: string;
  fonction: string;
};

const FONCTIONS = [
  'Conseiller en gestion de patrimoine',
  'Associé gérant',
  'Ingénieur patrimonial',
  'Assistant commercial',
];

export const buildConseillers = (cabinets: CabinetSeed[]): ConseillerSeed[] => {
  const random = createRandom(778899);
  const conseillers: ConseillerSeed[] = [];

  cabinets.forEach((cabinet, cabinetIndex) => {
    const nombre = cabinet.segment === 'OR' ? 3 : cabinet.segment === 'ARGENT' ? 2 : 1;

    for (let index = 0; index < nombre; index++) {
      const prenom = pick(random, PRENOMS);
      const nom = pick(random, NOMS);

      conseillers.push({
        key: `conseiller-${cabinetIndex}-${index}`,
        cabinetKey: cabinet.key,
        prenom,
        nom,
        email: sansAccents(
          `${prenom.toLowerCase()}.${nom.toLowerCase()}@${cabinet.domaine}`,
        ),
        fonction: index === 0 ? 'Associé gérant' : pick(random, FONCTIONS),
      });
    }
  });

  return conseillers;
};

export type MoisSeed = { annee: number; mois: number; premierJour: string };

// Les N derniers mois révolus, du plus ancien au plus récent.
export const buildMois = (reference: Date): MoisSeed[] =>
  Array.from({ length: NOMBRE_MOIS_HISTORIQUE }, (_, index) => {
    const date = new Date(
      Date.UTC(
        reference.getUTCFullYear(),
        reference.getUTCMonth() - NOMBRE_MOIS_HISTORIQUE + index,
        1,
      ),
    );

    return {
      annee: date.getUTCFullYear(),
      mois: date.getUTCMonth() + 1,
      premierJour: date.toISOString().slice(0, 10),
    };
  });

export type EncoursSeed = {
  key: string;
  cabinetKey: string;
  produitCode: string;
  mois: MoisSeed;
  collecteBrute: number;
  rachats: number;
  collecteNette: number;
  encoursFinMois: number;
};

// Un enregistrement par cabinet et par mois, ventilé sur le produit dominant du
// cabinet. Saisonnalité marquée en décembre (versements de fin d'année).
export const buildEncours = (
  cabinets: CabinetSeed[],
  moisListe: MoisSeed[],
): EncoursSeed[] => {
  const random = createRandom(424242);
  const encours: EncoursSeed[] = [];

  cabinets.forEach((cabinet, cabinetIndex) => {
    // Un cabinet encore en agrément ne produit pas.
    if (cabinet.statutActivite === 'EN_AGREMENT') {
      return;
    }

    const produit = PRODUITS[cabinetIndex % PRODUITS.length];
    let encoursCourant = cabinet.encoursTotal * 0.7;

    moisListe.forEach((mois, moisIndex) => {
      const saisonnalite = mois.mois === 12 ? 2.1 : mois.mois === 1 ? 1.4 : 1;
      const tendance = 1 + moisIndex / (moisListe.length * 2);

      const base =
        cabinet.statutActivite === 'DORMANT'
          ? between(random, 0, 4_000)
          : between(random, 25_000, 140_000);

      const collecteBrute = Math.round(base * saisonnalite * tendance);
      const tauxRachat =
        cabinet.statutActivite === 'DECOLLECTE'
          ? between(random, 1.4, 2.6)
          : between(random, 0.15, 0.6);
      const rachats = Math.round(collecteBrute * tauxRachat);
      const collecteNette = collecteBrute - rachats;

      encoursCourant = Math.max(0, encoursCourant + collecteNette);

      encours.push({
        key: `encours-${cabinetIndex}-${mois.annee}-${mois.mois}`,
        cabinetKey: cabinet.key,
        produitCode: produit.code,
        mois,
        collecteBrute,
        rachats,
        collecteNette,
        encoursFinMois: Math.round(encoursCourant),
      });
    });
  });

  return encours;
};

export type ContratSeed = {
  key: string;
  numero: string;
  cabinetKey: string;
  conseillerKey: string;
  produitCode: string;
  dateEffet: string;
  primeInitiale: number;
  encours: number;
  partUC: number;
  modeGestion: 'LIBRE' | 'PILOTEE' | 'HORIZON';
  statut: 'EN_SOUSCRIPTION' | 'ACTIF' | 'RACHETE' | 'RESILIE';
};

export const buildContrats = (
  cabinets: CabinetSeed[],
  conseillers: ConseillerSeed[],
  reference: Date,
): ContratSeed[] => {
  const random = createRandom(135791);
  const contrats: ContratSeed[] = [];
  const conseillersParCabinet = new Map<string, ConseillerSeed[]>();

  for (const conseiller of conseillers) {
    const liste = conseillersParCabinet.get(conseiller.cabinetKey) ?? [];
    liste.push(conseiller);
    conseillersParCabinet.set(conseiller.cabinetKey, liste);
  }

  cabinets.forEach((cabinet, cabinetIndex) => {
    if (cabinet.statutActivite === 'EN_AGREMENT') {
      return;
    }

    const nombre =
      cabinet.segment === 'OR' ? 14 : cabinet.segment === 'ARGENT' ? 8 : 4;
    const equipe = conseillersParCabinet.get(cabinet.key) ?? [];

    for (let index = 0; index < nombre; index++) {
      const produit = PRODUITS[Math.floor(random() * PRODUITS.length)];
      const anciennete = Math.floor(between(random, 0, 900));
      const dateEffet = new Date(reference);
      dateEffet.setUTCDate(dateEffet.getUTCDate() - anciennete);

      const primeInitiale = Math.round(between(random, 15_000, 320_000));
      const statut =
        index === 0 && cabinet.statutActivite === 'ACTIF'
          ? 'EN_SOUSCRIPTION'
          : cabinet.statutActivite === 'DECOLLECTE' && index % 4 === 0
            ? 'RACHETE'
            : 'ACTIF';

      contrats.push({
        key: `contrat-${cabinetIndex}-${index}`,
        numero: `${produit.code}-${(100000 + cabinetIndex * 100 + index).toString()}`,
        cabinetKey: cabinet.key,
        conseillerKey: equipe[index % Math.max(1, equipe.length)]?.key ?? equipe[0].key,
        produitCode: produit.code,
        dateEffet: dateEffet.toISOString().slice(0, 10),
        primeInitiale,
        encours: Math.round(primeInitiale * between(random, 0.9, 1.6)),
        partUC: Math.round(between(random, 0, 85)),
        modeGestion: pick(random, ['LIBRE', 'PILOTEE', 'HORIZON'] as const),
        statut,
      });
    }
  });

  return contrats;
};

export type HabilitationSeed = {
  key: string;
  libelle: string;
  type: 'ORIAS' | 'RC_PRO' | 'DDA' | 'LCB_FT';
  cabinetKey: string;
  conseillerKey: string | null;
  dateObtention: string;
  dateExpiration: string;
  statut: 'VALIDE' | 'A_RENOUVELER' | 'EXPIREE';
};

const LIBELLES_HABILITATION: Record<HabilitationSeed['type'], string> = {
  ORIAS: 'Immatriculation ORIAS',
  RC_PRO: 'Responsabilité civile professionnelle',
  DDA: 'Formation DDA 15h',
  LCB_FT: 'Formation LCB-FT',
};

// Une immatriculation et une RC Pro par cabinet, une formation DDA par conseiller.
// Un tiers des échéances tombe dans les 60 jours pour alimenter les alertes.
export const buildHabilitations = (
  cabinets: CabinetSeed[],
  conseillers: ConseillerSeed[],
  reference: Date,
): HabilitationSeed[] => {
  const random = createRandom(864213);
  const habilitations: HabilitationSeed[] = [];

  const ajouter = (
    key: string,
    type: HabilitationSeed['type'],
    cabinet: CabinetSeed,
    conseillerKey: string | null,
    joursAvantExpiration: number,
  ) => {
    const expiration = new Date(reference);
    expiration.setUTCDate(expiration.getUTCDate() + joursAvantExpiration);
    const obtention = new Date(expiration);
    obtention.setUTCFullYear(obtention.getUTCFullYear() - 1);

    habilitations.push({
      key,
      libelle: `${LIBELLES_HABILITATION[type]} - ${cabinet.nom}`,
      type,
      cabinetKey: cabinet.key,
      conseillerKey,
      dateObtention: obtention.toISOString().slice(0, 10),
      dateExpiration: expiration.toISOString().slice(0, 10),
      statut:
        joursAvantExpiration < 0
          ? 'EXPIREE'
          : joursAvantExpiration <= 60
            ? 'A_RENOUVELER'
            : 'VALIDE',
    });
  };

  cabinets.forEach((cabinet, cabinetIndex) => {
    const decalage = cabinetIndex % 3;
    const joursOrias =
      decalage === 0 ? Math.round(between(random, -40, 55)) : Math.round(between(random, 90, 330));

    ajouter(`habilitation-orias-${cabinetIndex}`, 'ORIAS', cabinet, null, joursOrias);
    ajouter(
      `habilitation-rcpro-${cabinetIndex}`,
      'RC_PRO',
      cabinet,
      null,
      Math.round(between(random, 30, 360)),
    );
  });

  conseillers.forEach((conseiller, index) => {
    const cabinet = cabinets.find((item) => item.key === conseiller.cabinetKey);

    if (!cabinet) {
      return;
    }

    ajouter(
      `habilitation-dda-${index}`,
      'DDA',
      cabinet,
      conseiller.key,
      index % 4 === 0 ? Math.round(between(random, -20, 50)) : Math.round(between(random, 70, 300)),
    );
  });

  return habilitations;
};

export type CampagneSeed = {
  key: string;
  nom: string;
  type: 'WEBINAIRE' | 'ROADSHOW' | 'INCENTIVE' | 'PETIT_DEJEUNER';
  region: RegionValue;
  dateDebut: string;
  dateFin: string;
  budget: number;
  objectifCollecte: number;
  statut: 'PLANIFIEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';
};

const THEMES_CAMPAGNE = [
  'Loi de finances et arbitrages de fin d’année',
  'PER: la collecte du dernier trimestre',
  'SCPI ISR: nouvelle poche immobilière',
  'Gestion pilotée: argumentaire commercial',
  'Transmission et clause bénéficiaire',
  'Unités de compte: pédagogie client',
];

export const buildCampagnes = (reference: Date): CampagneSeed[] => {
  const random = createRandom(975310);

  return Array.from({ length: 12 }, (_, index) => {
    const debut = new Date(reference);
    debut.setUTCDate(debut.getUTCDate() - 420 + index * 40);
    const fin = new Date(debut);
    fin.setUTCDate(fin.getUTCDate() + 2);

    const statut =
      fin < reference ? 'TERMINEE' : debut <= reference ? 'EN_COURS' : 'PLANIFIEE';

    return {
      key: `campagne-${index}`,
      nom: `${THEMES_CAMPAGNE[index % THEMES_CAMPAGNE.length]} (${debut.getUTCFullYear()})`,
      type: pick(random, ['WEBINAIRE', 'ROADSHOW', 'INCENTIVE', 'PETIT_DEJEUNER'] as const),
      region: REGIONS[index % REGIONS.length].value,
      dateDebut: debut.toISOString().slice(0, 10),
      dateFin: fin.toISOString().slice(0, 10),
      budget: Math.round(between(random, 4_000, 38_000)),
      objectifCollecte: Math.round(between(random, 200_000, 2_400_000)),
      statut: index === 4 ? 'ANNULEE' : statut,
    };
  });
};

export type ParticipationSeed = {
  key: string;
  libelle: string;
  campagneKey: string;
  cabinetKey: string;
  statut: 'INVITE' | 'INSCRIT' | 'PRESENT' | 'ABSENT';
  collecte90j: number;
};

export const buildParticipations = (
  campagnes: CampagneSeed[],
  cabinets: CabinetSeed[],
): ParticipationSeed[] => {
  const random = createRandom(159753);
  const participations: ParticipationSeed[] = [];

  campagnes.forEach((campagne, campagneIndex) => {
    const cibles = cabinets.filter((cabinet) => cabinet.region === campagne.region);

    cibles.forEach((cabinet, index) => {
      const statut =
        campagne.statut === 'TERMINEE'
          ? pick(random, ['PRESENT', 'PRESENT', 'ABSENT'] as const)
          : campagne.statut === 'ANNULEE'
            ? 'ABSENT'
            : pick(random, ['INVITE', 'INSCRIT'] as const);

      participations.push({
        key: `participation-${campagneIndex}-${index}`,
        libelle: `${cabinet.nom} - ${campagne.nom}`,
        campagneKey: campagne.key,
        cabinetKey: cabinet.key,
        statut,
        collecte90j:
          statut === 'PRESENT' ? Math.round(between(random, 0, 480_000)) : 0,
      });
    });
  });

  return participations;
};

export type VisiteSeed = {
  key: string;
  objet: string;
  cabinetKey: string;
  conseillerKey: string;
  dateVisite: string;
  canal: 'PHYSIQUE' | 'VISIO' | 'TELEPHONE';
  compteRendu: string;
  prochaineAction: string;
  dateProchaineAction: string;
};

const OBJETS_VISITE = [
  'Point trimestriel de production',
  'Présentation de la nouvelle SCPI',
  'Revue de portefeuille et arbitrages',
  'Relance après baisse de collecte',
  'Formation gestion pilotée',
  'Renouvellement de la convention',
];

const COMPTES_RENDUS = [
  "Rendez-vous au cabinet. Production en retrait sur le trimestre, le dirigeant explique qu'il a orienté ses clients vers le livret A par prudence. Il reste intéressé par le PER mais trouve le parcours de souscription trop long. Demande un comparatif de frais face à deux confrères. Bonne relation, pas de risque de rupture.",
  "Visio d'une heure. Le cabinet vient de recruter un ingénieur patrimonial, la capacité de production devrait doubler au second semestre. Souhaite être formé sur la gestion pilotée et disposer de supports client personnalisables. A évoqué une opération de croissance externe sur un cabinet voisin.",
  "Appel de relance. Aucune affaire depuis quatre mois. Le dirigeant est absorbé par un dossier de cession et délègue peu. Il ne remet pas en cause le partenariat mais demande qu'on le laisse tranquille jusqu'à la rentrée. À reprendre en septembre avec un angle transmission.",
  "Petit-déjeuner avec les deux associés. Très satisfaits du rendement servi cette année, ils veulent en faire un argument commercial. Demandent une plaquette et un webinaire dédié pour leurs clients. Potentiel de collecte estimé à 1,5 M€ sur le prochain trimestre si l'outil de souscription en ligne est mis en place.",
  "Revue de portefeuille. Part d'unités de compte très faible, le cabinet reste sur du fonds euros par habitude. On a travaillé ensemble deux dossiers clients pour illustrer l'intérêt d'une allocation mixte. Le dirigeant accepte de tester la gestion à horizon sur ses prochaines souscriptions.",
  "Rendez-vous de renouvellement de convention. Le cabinet demande une revalorisation de la rétrocession en s'appuyant sur une offre concurrente. Le volume actuel ne le justifie pas encore. Proposition faite: revoir le taux si la collecte dépasse 2 M€ sur douze mois glissants. Réponse attendue sous quinze jours.",
];

const PROCHAINES_ACTIONS = [
  'Envoyer le comparatif de frais PER',
  'Planifier la formation gestion pilotée',
  'Recontacter à la rentrée avec un angle transmission',
  'Transmettre la plaquette et caler le webinaire client',
  'Relire deux dossiers en allocation mixte',
  'Revenir avec une proposition de rétrocession conditionnée au volume',
];

export const buildVisites = (
  cabinets: CabinetSeed[],
  conseillers: ConseillerSeed[],
  reference: Date,
): VisiteSeed[] => {
  const random = createRandom(246810);
  const visites: VisiteSeed[] = [];

  cabinets.forEach((cabinet, cabinetIndex) => {
    const equipe = conseillers.filter((item) => item.cabinetKey === cabinet.key);

    if (equipe.length === 0) {
      return;
    }

    const nombre = cabinet.segment === 'OR' ? 6 : cabinet.segment === 'ARGENT' ? 4 : 3;

    for (let index = 0; index < nombre; index++) {
      const date = new Date(reference);
      date.setUTCDate(date.getUTCDate() - cabinet.joursDepuisDernierContact - index * 45);

      const echeance = new Date(reference);
      echeance.setUTCDate(echeance.getUTCDate() + Math.round(between(random, -20, 60)));

      const theme = Math.floor(random() * COMPTES_RENDUS.length);

      visites.push({
        key: `visite-${cabinetIndex}-${index}`,
        objet: `${OBJETS_VISITE[theme]} - ${cabinet.nom}`,
        cabinetKey: cabinet.key,
        conseillerKey: equipe[index % equipe.length].key,
        dateVisite: date.toISOString(),
        canal: pick(random, ['PHYSIQUE', 'VISIO', 'TELEPHONE'] as const),
        compteRendu: COMPTES_RENDUS[theme],
        // Seule la visite la plus récente porte une action ouverte.
        prochaineAction: index === 0 ? PROCHAINES_ACTIONS[theme] : '',
        dateProchaineAction: index === 0 ? echeance.toISOString().slice(0, 10) : '',
      });
    }
  });

  return visites;
};

export type OpportuniteSeed = {
  key: string;
  nom: string;
  cabinetKey: string;
  montant: number;
  etape: string;
  dateCloture: string;
};

const ETAPES = ['NEW', 'SCREENING', 'MEETING', 'PROPOSAL', 'CUSTOMER'] as const;

export const buildOpportunites = (
  cabinets: CabinetSeed[],
  reference: Date,
): OpportuniteSeed[] => {
  const random = createRandom(112358);
  const opportunites: OpportuniteSeed[] = [];

  cabinets.forEach((cabinet, cabinetIndex) => {
    if (cabinet.statutActivite === 'DORMANT') {
      return;
    }

    const nombre = cabinet.segment === 'OR' ? 2 : 1;

    for (let index = 0; index < nombre; index++) {
      const produit = PRODUITS[Math.floor(random() * PRODUITS.length)];
      const cloture = new Date(reference);
      cloture.setUTCDate(cloture.getUTCDate() + Math.round(between(random, 10, 150)));

      opportunites.push({
        key: `opportunite-${cabinetIndex}-${index}`,
        nom: `${produit.nom} - ${cabinet.nom}`,
        cabinetKey: cabinet.key,
        montant: Math.round(between(random, 80_000, 1_800_000)),
        etape: pick(random, ETAPES),
        dateCloture: cloture.toISOString().slice(0, 10),
      });
    }
  });

  return opportunites;
};

export type ConventionSeed = {
  key: string;
  reference: string;
  cabinetKey: string;
  dateSignature: string;
  dateEcheance: string;
  tauxRetrocession: number;
  gammes: string[];
  statut: 'EN_SIGNATURE' | 'ACTIVE' | 'SUSPENDUE' | 'RESILIEE';
};

export const buildConventions = (
  cabinets: CabinetSeed[],
  reference: Date,
): ConventionSeed[] => {
  const random = createRandom(314159);

  return cabinets.map((cabinet, index) => {
    const signature = new Date(reference);
    signature.setUTCDate(signature.getUTCDate() - Math.round(between(random, 200, 2200)));
    const echeance = new Date(signature);
    echeance.setUTCFullYear(echeance.getUTCFullYear() + 3);

    const gammes =
      cabinet.segment === 'OR'
        ? ['ASSURANCE_VIE', 'PER', 'CAPITALISATION', 'SCPI']
        : cabinet.segment === 'ARGENT'
          ? ['ASSURANCE_VIE', 'PER', 'CAPITALISATION']
          : ['ASSURANCE_VIE', 'PER'];

    return {
      key: `convention-${index}`,
      reference: `CONV-${signature.getUTCFullYear()}-${(index + 1).toString().padStart(3, '0')}`,
      cabinetKey: cabinet.key,
      dateSignature: signature.toISOString().slice(0, 10),
      dateEcheance: echeance.toISOString().slice(0, 10),
      tauxRetrocession: Number(between(random, 0.5, 1.1).toFixed(2)),
      gammes,
      statut:
        cabinet.statutActivite === 'EN_AGREMENT'
          ? 'EN_SIGNATURE'
          : cabinet.statutActivite === 'DORMANT' && index % 2 === 0
            ? 'SUSPENDUE'
            : 'ACTIVE',
    };
  });
};
