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

// ---------------------------------------------------------------------------
// Réseau salarié
//
// Les codes de cloisonnement (codeAgence, matriculeConseiller, region) sont posés
// directement par le générateur, jamais dérivés par les fonctions logiques: la
// démonstration doit tenir même sur une instance sans cloisonnement actif, et ne pas
// dépendre du passage d'un cron.
// ---------------------------------------------------------------------------

export const AGENCES_PAR_REGION = 3;
export const CONSEILLERS_PAR_AGENCE = 5;
export const CLIENTS_PAR_CONSEILLER = 10;

export type AgenceSeed = {
  key: string;
  nom: string;
  codeAgence: string;
  ville: string;
  region: RegionValue;
  typeAgence: 'AGENCE' | 'BUREAU_CONSEIL' | 'POINT_ACCUEIL' | 'DIGITALE';
  statut: 'EN_OUVERTURE' | 'OUVERTE' | 'FERMEE';
  dateOuverture: string;
  effectifCible: number;
};

export const buildAgences = (): AgenceSeed[] => {
  const random = createRandom(90210);

  return REGIONS.flatMap((region) =>
    Array.from({ length: AGENCES_PAR_REGION }, (_, rang) => {
      const ville = VILLES[region.value][rang % VILLES[region.value].length];
      const numero = rang + 1;
      const annee = 1998 + Math.floor(between(random, 0, 25));

      return {
        key: `agence-${region.value}-${numero}`,
        nom: `Agence ${ville}`,
        codeAgence: `AG-${region.value}-${numero}`,
        ville,
        region: region.value,
        // Une agence digitale par région, sans point d'accueil physique: c'est le canal
        // qui monte et il doit se voir dans les chiffres.
        typeAgence: rang === 2 ? 'DIGITALE' : rang === 1 ? 'BUREAU_CONSEIL' : 'AGENCE',
        statut: 'OUVERTE',
        dateOuverture: `${annee}-09-01`,
        effectifCible: CONSEILLERS_PAR_AGENCE + 1,
      } as AgenceSeed;
    }),
  );
};

export type CollaborateurSeed = {
  key: string;
  matricule: string;
  prenom: string;
  nom: string;
  nomComplet: string;
  emailPro: string;
  fonction:
    | 'DIRECTEUR_REGIONAL'
    | 'RESPONSABLE_AGENCE'
    | 'CONSEILLER_SALARIE';
  region: RegionValue;
  codeAgence: string;
  agenceKey: string | null;
  matriculeManager: string | null;
  dateEntree: string;
  statut: 'ACTIF' | 'SORTI';
  // Facteur de performance, entre 0.45 et 1.6. Porté ici plutôt que recalculé plus loin
  // pour que production, contrats et encours d'un même conseiller restent cohérents.
  performance: number;
};

const matricule = (rang: number) => `C${(rang + 1).toString().padStart(5, '0')}`;

const emailPro = (prenom: string, nom: string) =>
  `${sansAccents(prenom).toLowerCase()}.${sansAccents(nom).toLowerCase()}@reseau.example`;

// Une poignée de conseillers très au-dessus, une poignée nettement en retard, la masse
// autour de la cible. Sans cet étalement, la démonstration des écarts est plate.
const performanceDuRang = (rang: number, random: () => number) => {
  if (rang % 23 === 0) {
    return Number(between(random, 1.3, 1.6).toFixed(2));
  }

  if (rang % 17 === 0) {
    return Number(between(random, 0.45, 0.7).toFixed(2));
  }

  return Number(between(random, 0.85, 1.15).toFixed(2));
};

export const buildCollaborateurs = (
  agences: AgenceSeed[],
): CollaborateurSeed[] => {
  const random = createRandom(70707);
  const collaborateurs: CollaborateurSeed[] = [];
  let rang = 0;

  const nomme = () => {
    const prenom = pick(random, PRENOMS);
    const nom = pick(random, NOMS);

    return { prenom, nom, nomComplet: `${prenom} ${nom}` };
  };

  const directeurParRegion = new Map<RegionValue, string>();

  for (const region of REGIONS) {
    const identite = nomme();
    const code = matricule(rang);
    rang += 1;

    directeurParRegion.set(region.value, code);
    collaborateurs.push({
      key: `collaborateur-${code}`,
      matricule: code,
      ...identite,
      emailPro: emailPro(identite.prenom, identite.nom),
      fonction: 'DIRECTEUR_REGIONAL',
      region: region.value,
      codeAgence: '',
      agenceKey: null,
      matriculeManager: null,
      dateEntree: '2015-01-05',
      statut: 'ACTIF',
      performance: 1,
    });
  }

  for (const agence of agences) {
    const identiteResponsable = nomme();
    const codeResponsable = matricule(rang);
    rang += 1;

    collaborateurs.push({
      key: `collaborateur-${codeResponsable}`,
      matricule: codeResponsable,
      ...identiteResponsable,
      emailPro: emailPro(identiteResponsable.prenom, identiteResponsable.nom),
      fonction: 'RESPONSABLE_AGENCE',
      region: agence.region,
      codeAgence: agence.codeAgence,
      agenceKey: agence.key,
      matriculeManager: directeurParRegion.get(agence.region) ?? null,
      dateEntree: '2018-03-01',
      statut: 'ACTIF',
      performance: 1,
    });

    for (let index = 0; index < CONSEILLERS_PAR_AGENCE; index += 1) {
      const identite = nomme();
      const code = matricule(rang);

      collaborateurs.push({
        key: `collaborateur-${code}`,
        matricule: code,
        ...identite,
        emailPro: emailPro(identite.prenom, identite.nom),
        fonction: 'CONSEILLER_SALARIE',
        region: agence.region,
        codeAgence: agence.codeAgence,
        agenceKey: agence.key,
        matriculeManager: codeResponsable,
        dateEntree: `${2019 + (rang % 6)}-${((rang % 12) + 1).toString().padStart(2, '0')}-15`,
        statut: 'ACTIF',
        performance: performanceDuRang(rang, random),
      });

      rang += 1;
    }
  }

  return collaborateurs;
};

export const conseillersSalaries = (collaborateurs: CollaborateurSeed[]) =>
  collaborateurs.filter(
    (collaborateur) => collaborateur.fonction === 'CONSEILLER_SALARIE',
  );

export type ClientSeed = {
  key: string;
  reference: string;
  prenom: string;
  nom: string;
  nomComplet: string;
  email: string;
  telephone: string;
  ville: string;
  region: RegionValue;
  dateNaissance: string;
  segment: 'GRAND_PUBLIC' | 'PATRIMONIAL' | 'HAUT_DE_GAMME';
  statutRelation: 'PROSPECT' | 'CLIENT' | 'INACTIF';
  origine: 'AGENCE' | 'WEB' | 'RECOMMANDATION' | 'CAMPAGNE' | 'PORTEFEUILLE';
  matriculeConseiller: string;
  codeAgence: string;
  agenceKey: string;
  encoursTotal: number;
  joursDepuisDernierEntretien: number;
};

const SEGMENTS_CLIENT = [
  'GRAND_PUBLIC', 'GRAND_PUBLIC', 'GRAND_PUBLIC', 'GRAND_PUBLIC', 'GRAND_PUBLIC',
  'PATRIMONIAL', 'PATRIMONIAL', 'PATRIMONIAL', 'HAUT_DE_GAMME',
] as const;

const ORIGINES_CLIENT = [
  'AGENCE', 'AGENCE', 'RECOMMANDATION', 'RECOMMANDATION', 'WEB', 'CAMPAGNE', 'PORTEFEUILLE',
] as const;

export const buildClientsFinaux = (
  collaborateurs: CollaborateurSeed[],
  agences: AgenceSeed[],
): ClientSeed[] => {
  const random = createRandom(31415);
  const agenceParKey = new Map(agences.map((agence) => [agence.key, agence]));
  const clients: ClientSeed[] = [];

  conseillersSalaries(collaborateurs).forEach((conseiller, indexConseiller) => {
    const agence = agenceParKey.get(conseiller.agenceKey ?? '');

    for (let index = 0; index < CLIENTS_PAR_CONSEILLER; index += 1) {
      const prenom = pick(random, PRENOMS);
      const nom = pick(random, NOMS);
      const rang = indexConseiller * CLIENTS_PAR_CONSEILLER + index;
      const segment = pick(random, SEGMENTS_CLIENT);
      const encoursDeBase =
        segment === 'HAUT_DE_GAMME'
          ? between(random, 250_000, 900_000)
          : segment === 'PATRIMONIAL'
            ? between(random, 80_000, 250_000)
            : between(random, 5_000, 80_000);

      // Un client sur trente n'a pas été vu depuis plus de six mois: c'est ce qui
      // alimente la liste de rappel, et sans eux la vue est vide.
      const dormant = rang % 30 === 0;
      const prospect = rang % 11 === 0;

      clients.push({
        key: `client-${conseiller.matricule}-${index + 1}`,
        reference: `CL${(rang + 1).toString().padStart(6, '0')}`,
        prenom,
        nom,
        nomComplet: `${prenom} ${nom}`,
        email: `${sansAccents(prenom).toLowerCase()}.${sansAccents(nom).toLowerCase()}${rang}@example.com`,
        telephone: `06${(10_000_000 + rang * 7919).toString().slice(0, 8)}`,
        ville: agence?.ville ?? 'Paris',
        region: conseiller.region,
        dateNaissance: `${1950 + (rang % 45)}-${((rang % 12) + 1)
          .toString()
          .padStart(2, '0')}-${((rang % 27) + 1).toString().padStart(2, '0')}`,
        segment,
        statutRelation: prospect ? 'PROSPECT' : dormant && rang % 60 === 0 ? 'INACTIF' : 'CLIENT',
        origine: pick(random, ORIGINES_CLIENT),
        matriculeConseiller: conseiller.matricule,
        codeAgence: conseiller.codeAgence,
        agenceKey: conseiller.agenceKey ?? '',
        encoursTotal: prospect ? 0 : Math.round(encoursDeBase * conseiller.performance),
        joursDepuisDernierEntretien: dormant
          ? Math.round(between(random, 200, 420))
          : Math.round(between(random, 5, 150)),
      });
    }
  });

  return clients;
};

export type EntretienSeed = {
  key: string;
  objet: string;
  clientKey: string;
  matriculeConseiller: string;
  codeAgence: string;
  region: RegionValue;
  agenceKey: string;
  dateEntretien: string;
  canal: 'PHYSIQUE' | 'VISIO' | 'TELEPHONE';
  typeEntretien: 'DECOUVERTE' | 'PROPOSITION' | 'SUIVI_ANNUEL' | 'RECLAMATION';
  compteRendu: string;
  prochaineAction: string | null;
  dateProchaineAction: string | null;
  documentConseilRemis: boolean;
};

const OBJETS_ENTRETIEN: Record<EntretienSeed['typeEntretien'], readonly string[]> = {
  DECOUVERTE: ['Premier rendez-vous', 'Bilan patrimonial initial', 'Point de situation après recommandation'],
  PROPOSITION: ['Présentation de la proposition', 'Arbitrage entre deux allocations', 'Remise du projet PER'],
  SUIVI_ANNUEL: ['Point annuel de portefeuille', 'Revue de performance', 'Actualisation du profil de risque'],
  RECLAMATION: ['Réclamation sur les frais', 'Retard de versement', 'Contestation d’un arbitrage'],
};

const COMPTES_RENDUS_ENTRETIEN: Record<
  EntretienSeed['typeEntretien'],
  readonly string[]
> = {
  DECOUVERTE: [
    "Premier rendez-vous en agence. Le client vient de céder une résidence secondaire et cherche à placer 120 000 euros sans immobiliser la somme plus de cinq ans. Profil prudent assumé, il refuse toute exposition actions supérieure à 30 %. Situation familiale à préciser avant toute proposition: deux enfants d'un premier mariage, la question de la clause bénéficiaire est ouverte.",
    "Rendez-vous obtenu par recommandation d'un client de l'agence. Couple de quadragénaires, revenus confortables, aucune épargne structurée en dehors du livret A et de l'épargne salariale. L'objectif exprimé est la préparation de la retraite, l'horizon est long. Bonne écoute, mais ils veulent comparer avec leur banque avant de s'engager.",
    "Bilan patrimonial d'une heure et demie. Le client est travailleur non salarié, sa capacité d'épargne varie fortement d'une année sur l'autre. Le versement programmé n'est pas adapté, il faut privilégier des versements libres. A demandé une simulation de déduction fiscale sur le PER TNS.",
  ],
  PROPOSITION: [
    "Présentation de l'allocation proposée. Le client valide le principe mais demande à réduire la part d'unités de compte de 40 % à 25 %, ce qui a été fait séance tenante. Document de conseil remis et signé. Souscription attendue sous quinze jours, une fois la vente de son ancien contrat concurrent débouclée.",
    "Rendez-vous en visioconférence. La proposition PER a été bien reçue, l'économie d'impôt estimée emporte la décision. Le client s'interroge sur la disponibilité des fonds en cas d'achat de résidence principale: le cas de déblocage anticipé lui a été expliqué et documenté. Reste à obtenir son avis d'imposition.",
    "Le client hésite entre deux formules. Il a été mis en garde sur le fait qu'un versement massif en une fois expose au point d'entrée; l'échelonnement sur six mois lui a été recommandé et il l'accepte. Le devoir de conseil est tracé, l'écart avec sa demande initiale figure au dossier.",
  ],
  SUIVI_ANNUEL: [
    "Point annuel. Performance conforme à l'attendu sur le fonds en euros, décevante sur la poche actions internationales. Le client ne souhaite pas arbitrer, il rappelle qu'il a un horizon à dix ans. Profil de risque réactualisé sans changement. Prochain versement programmé maintenu.",
    "Revue de portefeuille au téléphone, à la demande du client. Sa situation a changé: départ à la retraite avancé de deux ans. L'allocation doit être sécurisée progressivement, un passage en gestion à horizon a été proposé et retenu. À formaliser au prochain rendez-vous physique.",
    "Point annuel en agence. Le client est satisfait mais trouve les frais de gestion élevés au regard de ce que lui propose un acteur en ligne. Comparaison faite devant lui sur trois ans nets de frais. Il reste, sans enthousiasme. Vigilance sur ce dossier.",
  ],
  RECLAMATION: [
    "Le client conteste des frais d'arbitrage qu'il estime ne pas avoir été annoncés. Vérification faite, ils figurent bien au document remis lors de la souscription, mais la formulation prête à confusion. Geste commercial demandé au siège, réponse attendue sous dix jours. Relation à préserver, le client est ancien et bien doté.",
    "Retard de versement de quinze jours sur un rachat partiel demandé pour un besoin daté. Le client est légitimement mécontent. Explication donnée sur le délai de traitement, excuses présentées, dossier remonté au middle-office pour accélération. À rappeler dès que le virement est parti.",
    "Le client conteste un arbitrage qu'il dit ne pas avoir demandé. Historique vérifié: l'ordre a bien été passé depuis son espace en ligne. Preuve transmise, tension retombée, mais la confiance est entamée. Prévoir un rendez-vous physique pour reprendre le dossier au calme.",
  ],
};

const PROCHAINES_ACTIONS_ENTRETIEN = [
  'Envoyer la simulation de déduction fiscale',
  'Recontacter après réception de l’avis d’imposition',
  'Formaliser le passage en gestion à horizon',
  'Rappeler dès que le virement est parti',
  'Préparer la clause bénéficiaire avec le service juridique',
  'Relancer après la comparaison avec sa banque',
];

export const buildEntretiens = (
  clients: ClientSeed[],
  reference: Date,
): EntretienSeed[] => {
  const random = createRandom(161803);
  const entretiens: EntretienSeed[] = [];

  clients.forEach((client, indexClient) => {
    // Un prospect a un seul entretien de découverte, un client en a deux ou trois.
    const nombre =
      client.statutRelation === 'PROSPECT' ? 1 : 2 + (indexClient % 2);

    for (let index = 0; index < nombre; index += 1) {
      const typeEntretien: EntretienSeed['typeEntretien'] =
        index === 0
          ? 'DECOUVERTE'
          : index === 1
            ? 'PROPOSITION'
            : indexClient % 13 === 0
              ? 'RECLAMATION'
              : 'SUIVI_ANNUEL';

      const joursAvant =
        client.joursDepuisDernierEntretien + (nombre - 1 - index) * 120;
      const date = new Date(reference.getTime() - joursAvant * 86_400_000);
      const aUneSuite = index === nombre - 1 && indexClient % 3 === 0;

      entretiens.push({
        key: `entretien-${client.key}-${index + 1}`,
        objet: pick(random, OBJETS_ENTRETIEN[typeEntretien]),
        clientKey: client.key,
        matriculeConseiller: client.matriculeConseiller,
        codeAgence: client.codeAgence,
        region: client.region,
        agenceKey: client.agenceKey,
        dateEntretien: date.toISOString(),
        canal: pick(random, ['PHYSIQUE', 'VISIO', 'TELEPHONE'] as const),
        typeEntretien,
        compteRendu: pick(random, COMPTES_RENDUS_ENTRETIEN[typeEntretien]),
        prochaineAction: aUneSuite ? pick(random, PROCHAINES_ACTIONS_ENTRETIEN) : null,
        dateProchaineAction: aUneSuite
          ? new Date(reference.getTime() + between(random, 3, 45) * 86_400_000)
              .toISOString()
              .slice(0, 10)
          : null,
        documentConseilRemis: typeEntretien === 'PROPOSITION',
      });
    }
  });

  return entretiens;
};

export type ContratSalarieSeed = {
  key: string;
  numero: string;
  clientKey: string;
  matriculeConseiller: string;
  codeAgence: string;
  region: RegionValue;
  agenceKey: string;
  produitCode: string;
  dateEffet: string;
  primeInitiale: number;
  encours: number;
  partUC: number;
  modeGestion: 'LIBRE' | 'PILOTEE' | 'HORIZON';
  statut: 'EN_SOUSCRIPTION' | 'ACTIF' | 'RACHETE' | 'RESILIE';
};

export const buildContratsSalaries = (
  clients: ClientSeed[],
  reference: Date,
): ContratSalarieSeed[] => {
  const random = createRandom(271828);
  const contrats: ContratSalarieSeed[] = [];

  clients.forEach((client, indexClient) => {
    if (client.statutRelation === 'PROSPECT') {
      return;
    }

    // Deux à quatre contrats par client: en dessous, la production trimestrielle d'un
    // conseiller repose sur trop peu d'affaires et son taux d'atteinte passe de 0 à 300 %
    // d'un trimestre à l'autre, ce qui ne ressemble à aucun réseau réel.
    const nombre = client.segment === 'GRAND_PUBLIC' ? 2 : 3 + (indexClient % 2);

    for (let index = 0; index < nombre; index += 1) {
      const produit = PRODUITS[(indexClient + index) % PRODUITS.length];
      // Concentrée sur les quatre derniers trimestres: étalée sur plusieurs années,
      // la production trimestrielle d'un conseiller tomberait souvent à zéro et le
      // suivi des objectifs n'aurait rien à montrer.
      const dateEffet = new Date(
        reference.getTime() - between(random, 20, 420) * 86_400_000,
      );
      const primeInitiale = Math.round(
        (client.encoursTotal / nombre) * between(random, 0.6, 0.95),
      );

      contrats.push({
        key: `contrat-sal-${client.key}-${index + 1}`,
        numero: `S${(indexClient * 10 + index + 1).toString().padStart(8, '0')}`,
        clientKey: client.key,
        matriculeConseiller: client.matriculeConseiller,
        codeAgence: client.codeAgence,
        region: client.region,
        agenceKey: client.agenceKey,
        produitCode: produit.code,
        dateEffet: dateEffet.toISOString().slice(0, 10),
        primeInitiale,
        encours: Math.round(primeInitiale * between(random, 0.92, 1.45)),
        partUC: Number(
          between(random, client.segment === 'GRAND_PUBLIC' ? 5 : 25, 70).toFixed(0),
        ),
        modeGestion: pick(random, ['LIBRE', 'PILOTEE', 'HORIZON'] as const),
        statut: indexClient % 37 === 0 ? 'RACHETE' : 'ACTIF',
      });
    }
  });

  return contrats;
};

export type OpportuniteSalarieeSeed = {
  key: string;
  nom: string;
  clientKey: string;
  matriculeConseiller: string;
  codeAgence: string;
  region: RegionValue;
  agenceKey: string;
  produitCode: string;
  etape:
    | 'PROJET'
    | 'RDV_DECOUVERTE'
    | 'PROPOSITION'
    | 'DOSSIER_TRANSMIS'
    | 'SOUSCRIT'
    | 'ABANDON';
  montant: number;
  dateCloture: string;
};

const ETAPES_SOUSCRIPTION = [
  'PROJET',
  'RDV_DECOUVERTE',
  'PROPOSITION',
  'DOSSIER_TRANSMIS',
  'SOUSCRIT',
  'ABANDON',
] as const;

// Une opportunité pour un client sur trois: le pipeline doit être lisible en kanban,
// pas saturé. Les étapes sont réparties pour qu'aucune colonne ne soit vide.
export const buildOpportunitesSalariees = (
  clients: ClientSeed[],
  reference: Date,
): OpportuniteSalarieeSeed[] => {
  const random = createRandom(577215);

  return clients
    .filter((_, index) => index % 3 === 0)
    .map((client, index) => {
      const produit = PRODUITS[index % PRODUITS.length];
      const etape = ETAPES_SOUSCRIPTION[index % ETAPES_SOUSCRIPTION.length];

      return {
        key: `opportunite-sal-${client.key}`,
        nom: `${produit.nom} - ${client.nomComplet}`,
        clientKey: client.key,
        matriculeConseiller: client.matriculeConseiller,
        codeAgence: client.codeAgence,
        region: client.region,
        agenceKey: client.agenceKey,
        produitCode: produit.code,
        etape,
        montant: Math.round(between(random, 8_000, 180_000)),
        dateCloture: new Date(
          reference.getTime() + between(random, -60, 90) * 86_400_000,
        )
          .toISOString()
          .slice(0, 10),
      };
    });
};

export type EncoursSalarieSeed = {
  key: string;
  agenceKey: string;
  codeAgence: string;
  region: RegionValue;
  produitCode: string;
  mois: MoisSeed;
  collecteBrute: number;
  rachats: number;
  collecteNette: number;
  encoursFinMois: number;
};

// Une ligne par agence et par mois. Le montant dérive de la performance des conseillers
// de l'agence, pas d'un tirage indépendant: sinon le classement des conseillers et les
// chiffres de l'agence se contrediraient à l'écran.
export const buildEncoursSalaries = (
  agences: AgenceSeed[],
  collaborateurs: CollaborateurSeed[],
  moisListe: MoisSeed[],
): EncoursSalarieSeed[] => {
  const random = createRandom(141421);
  const encours: EncoursSalarieSeed[] = [];

  agences.forEach((agence, indexAgence) => {
    const equipe = conseillersSalaries(collaborateurs).filter(
      (conseiller) => conseiller.agenceKey === agence.key,
    );
    const performanceAgence = equipe.reduce(
      (total, conseiller) => total + conseiller.performance,
      0,
    );
    const produit = PRODUITS[indexAgence % PRODUITS.length];
    let encoursCourant = 4_000_000 * performanceAgence;

    for (const mois of moisListe) {
      // Décembre concentre les versements de fin d'année, comme sur le réseau CGP.
      const saison = mois.mois === 12 ? 1.9 : mois.mois === 1 ? 0.7 : 1;
      const collecteBrute = Math.round(
        120_000 * performanceAgence * saison * between(random, 0.8, 1.2),
      );
      const rachats = Math.round(collecteBrute * between(random, 0.35, 0.85));

      encoursCourant += collecteBrute - rachats;

      encours.push({
        key: `encours-sal-${agence.codeAgence}-${mois.premierJour}`,
        agenceKey: agence.key,
        codeAgence: agence.codeAgence,
        region: agence.region,
        produitCode: produit.code,
        mois,
        collecteBrute,
        rachats,
        collecteNette: collecteBrute - rachats,
        encoursFinMois: Math.round(encoursCourant),
      });
    }
  });

  return encours;
};

export type TrimestreSeed = {
  cle: string;
  libelle: string;
  debut: string;
  fin: string;
};

// Les quatre derniers trimestres révolus, du plus ancien au plus récent.
export const buildTrimestres = (reference: Date): TrimestreSeed[] =>
  Array.from({ length: 4 }, (_, index) => {
    const trimestreCourant = Math.floor(reference.getUTCMonth() / 3);
    const debut = new Date(
      Date.UTC(reference.getUTCFullYear(), (trimestreCourant - 4 + index) * 3, 1),
    );
    const fin = new Date(
      Date.UTC(debut.getUTCFullYear(), debut.getUTCMonth() + 3, 0),
    );
    const rang = Math.floor(debut.getUTCMonth() / 3) + 1;

    return {
      cle: `${debut.getUTCFullYear()}-T${rang}`,
      libelle: `T${rang} ${debut.getUTCFullYear()}`,
      debut: debut.toISOString().slice(0, 10),
      fin: fin.toISOString().slice(0, 10),
    };
  });

export type ObjectifSeed = {
  key: string;
  libelle: string;
  niveau: 'CONSEILLER' | 'AGENCE' | 'REGION' | 'RESEAU';
  trimestre: TrimestreSeed;
  matriculeConseiller: string | null;
  codeAgence: string | null;
  region: RegionValue | null;
  collaborateurKey: string | null;
  agenceKey: string | null;
  cible: number;
  realise: number;
  poids: number;
};

// La cible est déduite de la production réellement générée, pas tirée au hasard: on vise
// un taux d'atteinte donné et on en déduit la cible. C'est le seul moyen d'obtenir une
// démonstration où le classement des conseillers, les alertes et le variable racontent la
// même histoire que les contrats, et où le recalcul nocturne retombe sur ses pieds.
export const buildObjectifs = (
  collaborateurs: CollaborateurSeed[],
  agences: AgenceSeed[],
  contrats: ContratSalarieSeed[],
  encoursSalaries: EncoursSalarieSeed[],
  reference: Date,
): ObjectifSeed[] => {
  const random = createRandom(112358);
  const trimestres = buildTrimestres(reference);
  const objectifs: ObjectifSeed[] = [];

  const productionSur = (
    trimestre: TrimestreSeed,
    predicat: (contrat: ContratSalarieSeed) => boolean,
  ) =>
    contrats
      .filter(
        (contrat) =>
          contrat.dateEffet >= trimestre.debut &&
          contrat.dateEffet <= trimestre.fin &&
          predicat(contrat),
      )
      .reduce((total, contrat) => total + contrat.primeInitiale, 0);

  // Un objectif d'agence se lit dans les encours, jamais dans les contrats: c'est la
  // source que le recalcul nocturne interroge à ce niveau, et poser la cible sur une
  // autre base ferait diverger le jeu de démonstration dès le premier passage du cron.
  const collecteAgenceSur = (trimestre: TrimestreSeed, codeAgence: string) =>
    encoursSalaries
      .filter(
        (ligne) =>
          ligne.codeAgence === codeAgence &&
          ligne.mois.premierJour >= trimestre.debut &&
          ligne.mois.premierJour <= trimestre.fin,
      )
      .reduce((total, ligne) => total + ligne.collecteNette, 0);

  const cibleDepuis = (realise: number, tauxVise: number) =>
    tauxVise > 0 ? Math.max(1000, Math.round((realise * 100) / tauxVise)) : 1000;

  // La cible d'un conseiller est assise sur sa production moyenne, pas sur celle du
  // trimestre visé: sinon la cible suivrait le réalisé et le taux d'atteinte vaudrait
  // toujours la même chose. C'est la variation d'un trimestre à l'autre qui doit se voir.
  const moyenneTrimestrielle = new Map(
    conseillersSalaries(collaborateurs).map((conseiller) => [
      conseiller.matricule,
      trimestres.reduce(
        (total, trimestre) =>
          total +
          productionSur(
            trimestre,
            (contrat) => contrat.matriculeConseiller === conseiller.matricule,
          ),
        0,
      ) / trimestres.length,
    ]),
  );

  for (const trimestre of trimestres) {
    for (const conseiller of conseillersSalaries(collaborateurs)) {
      const realise = productionSur(
        trimestre,
        (contrat) => contrat.matriculeConseiller === conseiller.matricule,
      );
      // Une cible est une ambition: on la pose légèrement au-dessus de la moyenne.
      const tauxVise = Math.round(between(random, 88, 112));

      objectifs.push({
        key: `objectif-conseiller-${conseiller.matricule}-${trimestre.cle}`,
        libelle: `${conseiller.nomComplet} - ${trimestre.libelle}`,
        niveau: 'CONSEILLER',
        trimestre,
        matriculeConseiller: conseiller.matricule,
        codeAgence: conseiller.codeAgence,
        region: conseiller.region,
        collaborateurKey: conseiller.key,
        agenceKey: conseiller.agenceKey,
        cible: cibleDepuis(
          moyenneTrimestrielle.get(conseiller.matricule) ?? 0,
          tauxVise,
        ),
        realise,
        poids: 1,
      });
    }

    for (const agence of agences) {
      const realise = collecteAgenceSur(trimestre, agence.codeAgence);
      const moyenneAgence =
        trimestres.reduce(
          (total, autre) => total + collecteAgenceSur(autre, agence.codeAgence),
          0,
        ) / trimestres.length;
      const tauxVise = Math.round(between(random, 92, 108));

      objectifs.push({
        key: `objectif-agence-${agence.codeAgence}-${trimestre.cle}`,
        libelle: `${agence.nom} - ${trimestre.libelle}`,
        niveau: 'AGENCE',
        trimestre,
        matriculeConseiller: null,
        codeAgence: agence.codeAgence,
        region: agence.region,
        collaborateurKey: null,
        agenceKey: agence.key,
        cible: cibleDepuis(moyenneAgence, tauxVise),
        realise,
        poids: 1,
      });
    }
  }

  return objectifs;
};

export type RemunerationSeed = {
  key: string;
  libelle: string;
  collaborateurKey: string;
  matriculeConseiller: string;
  codeAgence: string;
  region: RegionValue;
  agenceKey: string;
  trimestre: TrimestreSeed;
  base: number;
  taux: number;
  montant: number;
  statut: 'SIMULEE' | 'VALIDEE' | 'PAYEE';
};

// Le variable reprend le taux de l'objectif du conseiller, avec le seuil et le plafond
// que le traitement applique. Les trimestres passés sont payés, le dernier reste simulé:
// c'est ce qui rend la démonstration du recalcul lisible.
export const buildRemunerations = (
  objectifs: ObjectifSeed[],
  collaborateurs: CollaborateurSeed[],
  seuil = 80,
  plafond = 150,
): RemunerationSeed[] => {
  const parMatricule = new Map(
    collaborateurs.map((collaborateur) => [collaborateur.matricule, collaborateur]),
  );
  const trimestres = [
    ...new Set(objectifs.map((objectif) => objectif.trimestre.cle)),
  ];
  const dernierTrimestre = trimestres.at(-1);

  return objectifs
    .filter((objectif) => objectif.niveau === 'CONSEILLER')
    .map((objectif) => {
      const conseiller = parMatricule.get(objectif.matriculeConseiller ?? '');
      const taux =
        objectif.cible > 0
          ? Number(((objectif.realise / objectif.cible) * 100).toFixed(1))
          : 0;
      const base = 2_500;

      return {
        key: `remuneration-${objectif.matriculeConseiller}-${objectif.trimestre.cle}`,
        libelle: `${conseiller?.nomComplet ?? ''} - ${objectif.trimestre.libelle}`,
        collaborateurKey: objectif.collaborateurKey ?? '',
        matriculeConseiller: objectif.matriculeConseiller ?? '',
        codeAgence: objectif.codeAgence ?? '',
        region: objectif.region as RegionValue,
        agenceKey: objectif.agenceKey ?? '',
        trimestre: objectif.trimestre,
        base,
        taux,
        montant:
          taux < seuil ? 0 : Math.round((base * Math.min(taux, plafond)) / 100),
        statut:
          objectif.trimestre.cle === dernierTrimestre ? 'SIMULEE' : 'PAYEE',
      };
    });
};

// ---------------------------------------------------------------------------
// Self-service CGP: demandes, sollicitations, rétrocessions
// ---------------------------------------------------------------------------

export type DemandeSeed = {
  key: string;
  reference: string;
  typeDemande:
    | 'AGREMENT'
    | 'CONVENTION'
    | 'HABILITATION_PRODUIT'
    | 'MODIFICATION_COORDONNEES'
    | 'RESILIATION';
  statut:
    | 'RECUE'
    | 'EN_INSTRUCTION'
    | 'COMPLEMENT_REQUIS'
    | 'VALIDEE'
    | 'REFUSEE'
    | 'ANNULEE'
    | 'CLOTUREE';
  sourceDemande: 'FORMULAIRE_PUBLIC' | 'ESPACE_CGP' | 'INSPECTEUR' | 'EMAIL';
  cabinetKey: string | null;
  raisonSociale: string;
  numeroOrias: string;
  region: RegionValue;
  gammes: readonly string[];
  emailContact: string;
  telephoneContact: string;
  messageAuCabinet: string;
  noteInstruction: string;
  motifRefus: string;
  joursDepuisSoumission: number;
  joursDepuisDecision: number | null;
};

const RAISONS_SOCIALES_PROSPECT = [
  'Patrimoine & Horizon',
  'Cabinet Vallée Conseil',
  'Atlantique Gestion Privée',
  'Sillon Patrimoine',
  'Ophéa Conseil',
  'Nord Épargne Associés',
  'Rives du Rhône Patrimoine',
  'Mistral Gestion',
];

const MESSAGES_CABINET: Record<DemandeSeed['statut'], string> = {
  RECUE: 'Votre demande nous est bien parvenue, elle sera instruite sous 5 jours ouvrés.',
  EN_INSTRUCTION: "Votre dossier est en cours d'instruction par votre inspecteur régional.",
  COMPLEMENT_REQUIS:
    "Merci de nous transmettre votre attestation RC professionnelle en cours de validité.",
  VALIDEE: 'Votre demande est validée, votre convention vous parvient par voie électronique.',
  REFUSEE: 'Votre demande ne peut aboutir en l’état.',
  ANNULEE: 'Demande annulée à votre initiative.',
  CLOTUREE: 'Dossier clos.',
};

const NOTES_INSTRUCTION: Record<DemandeSeed['statut'], string> = {
  RECUE: '',
  EN_INSTRUCTION: 'ORIAS vérifié, RC Pro à contrôler.',
  COMPLEMENT_REQUIS: 'RC Pro expirée depuis 2 mois, relance envoyée.',
  VALIDEE: 'Pièces complètes, taux de rétrocession aligné sur la grille standard.',
  REFUSEE: 'Encours prévisionnel très inférieur au seuil de la convention.',
  ANNULEE: 'Le cabinet a retiré sa demande.',
  CLOTUREE: 'Dossier archivé.',
};

const MOTIFS_REFUS: Record<string, string> = {
  REFUSEE: 'Volume prévisionnel insuffisant au regard de la grille de partenariat.',
};

// Quarante demandes réparties sur les sept statuts, dont une partie sans cabinet:
// une demande d'agrément arrive d'un cabinet que l'assureur ne connaît pas encore, et
// c'est précisément ce cas que la route publique doit savoir traiter sans créer de
// `company` prématurément.
export const buildDemandes = (
  cabinets: CabinetSeed[],
  cabinetPartenaireIndex = 1,
): DemandeSeed[] => {
  const random = createRandom(707071);
  const statuts: DemandeSeed['statut'][] = [
    'RECUE',
    'EN_INSTRUCTION',
    'COMPLEMENT_REQUIS',
    'VALIDEE',
    'REFUSEE',
    'ANNULEE',
    'CLOTUREE',
  ];
  const types: DemandeSeed['typeDemande'][] = [
    'AGREMENT',
    'CONVENTION',
    'HABILITATION_PRODUIT',
    'MODIFICATION_COORDONNEES',
    'RESILIATION',
  ];
  const gammesPossibles = ['ASSURANCE_VIE', 'PER', 'CAPITALISATION', 'SCPI'] as const;

  return Array.from({ length: 40 }, (_, index) => {
    const statut = statuts[index % statuts.length];
    const typeDemande = types[index % types.length];
    const estProspect = typeDemande === 'AGREMENT';
    // Une demande sur six est rattachée au cabinet qui porte le siège partenaire de la
    // démonstration: sans elles, l'espace CGP et la vue « Mes demandes » sont vides.
    const cabinet =
      !estProspect && index % 6 === 1
        ? cabinets[cabinetPartenaireIndex]
        : cabinets[(index * 7) % cabinets.length];
    const raisonSociale = estProspect
      ? `${RAISONS_SOCIALES_PROSPECT[index % RAISONS_SOCIALES_PROSPECT.length]} ${index}`
      : cabinet.nom;
    const region = estProspect ? REGIONS[index % REGIONS.length].value : cabinet.region;
    const joursDepuisSoumission = Math.round(between(random, 1, 240));
    const decidee = ['VALIDEE', 'REFUSEE', 'ANNULEE', 'CLOTUREE'].includes(statut);

    return {
      key: `demande-${index}`,
      reference: `DEM-${(2026).toString()}-${(index + 1).toString().padStart(4, '0')}`,
      typeDemande,
      statut,
      sourceDemande: estProspect
        ? 'FORMULAIRE_PUBLIC'
        : index % 3 === 0
          ? 'ESPACE_CGP'
          : index % 3 === 1
            ? 'INSPECTEUR'
            : 'EMAIL',
      cabinetKey: estProspect ? null : cabinet.key,
      raisonSociale,
      numeroOrias: estProspect
        ? `${(19000000 + index * 211).toString().padStart(8, '0')}`
        : cabinet.numeroOrias,
      region,
      gammes: gammesPossibles.slice(0, 1 + (index % gammesPossibles.length)),
      emailContact: `contact${index}@${sansAccents(raisonSociale)
        .toLowerCase()
        .replace(/[^a-z]/g, '')}.fr`,
      telephoneContact: `6${(10 + (index % 80)).toString().padStart(2, '0')}${(20 + (index % 70)).toString().padStart(2, '0')}${(30 + (index % 60)).toString().padStart(2, '0')}${(40 + (index % 50)).toString().padStart(2, '0')}`,
      messageAuCabinet: MESSAGES_CABINET[statut],
      noteInstruction: NOTES_INSTRUCTION[statut],
      motifRefus: MOTIFS_REFUS[statut] ?? '',
      joursDepuisSoumission,
      joursDepuisDecision: decidee
        ? Math.max(0, joursDepuisSoumission - Math.round(between(random, 2, 20)))
        : null,
    };
  });
};

export type SollicitationSeed = {
  key: string;
  reference: string;
  typeSollicitation:
    | 'INFORMATION'
    | 'SUPPORT_TECHNIQUE'
    | 'DOCUMENTATION'
    | 'INSCRIPTION_EVENEMENT'
    | 'RECLAMATION';
  statut: 'OUVERTE' | 'EN_COURS' | 'EN_ATTENTE_CABINET' | 'RESOLUE' | 'CLOTUREE';
  priorite: 'BASSE' | 'NORMALE' | 'HAUTE';
  cabinetKey: string;
  campagneKey: string | null;
  region: RegionValue;
  objet: string;
  message: string;
  reponse: string;
  heuresDepuisOuverture: number;
  heuresAvantEcheance: number;
  horsSla: boolean;
  heuresDepuisResolution: number | null;
};

const OBJETS_SOLLICITATION: Record<
  SollicitationSeed['typeSollicitation'],
  readonly string[]
> = {
  INFORMATION: [
    'Grille de rétrocession sur la gamme Privilège',
    'Conditions de la nouvelle offre PER',
    'Modalités de versement programmé',
  ],
  SUPPORT_TECHNIQUE: [
    'Accès extranet bloqué depuis ce matin',
    'Erreur au téléchargement des relevés trimestriels',
    'Signature électronique refusée sur un dossier',
  ],
  DOCUMENTATION: [
    'Envoi des DIC actualisés',
    'Kit commercial SCPI ISR',
    'Attestation de rétrocession pour le commissaire aux comptes',
  ],
  INSCRIPTION_EVENEMENT: [
    'Inscription au webinaire de fin d’année',
    'Deux places au petit-déjeuner régional',
    'Participation au roadshow patrimonial',
  ],
  RECLAMATION: [
    'Retard de versement de la rétrocession du mois',
    'Écart sur l’assiette de commissionnement',
    'Dossier client en souffrance depuis trois semaines',
  ],
};

// Cent vingt sollicitations, dont une quinzaine hors SLA: sans elles la vue
// « Hors SLA » et le suivi de charge par inspecteur seraient vides.
export const buildSollicitations = (
  cabinets: CabinetSeed[],
  campagnes: CampagneSeed[],
  slaHeures = 48,
  cabinetPartenaireIndex = 1,
): SollicitationSeed[] => {
  const random = createRandom(313373);
  const types: SollicitationSeed['typeSollicitation'][] = [
    'INFORMATION',
    'SUPPORT_TECHNIQUE',
    'DOCUMENTATION',
    'INSCRIPTION_EVENEMENT',
    'RECLAMATION',
  ];
  const statuts: SollicitationSeed['statut'][] = [
    'OUVERTE',
    'EN_COURS',
    'EN_ATTENTE_CABINET',
    'RESOLUE',
    'CLOTUREE',
  ];
  const actifs = cabinets.filter((cabinet) => cabinet.statutActivite !== 'EN_AGREMENT');

  return Array.from({ length: 120 }, (_, index) => {
    const cabinet =
      index % 8 === 3 ? cabinets[cabinetPartenaireIndex] : actifs[index % actifs.length];
    const typeSollicitation = types[index % types.length];
    const statut = statuts[Math.floor(index / 5) % statuts.length];
    const resolue = statut === 'RESOLUE' || statut === 'CLOTUREE';
    const heuresDepuisOuverture = Math.round(between(random, 2, 900));
    const horsSla = !resolue && heuresDepuisOuverture > slaHeures;

    return {
      key: `sollicitation-${index}`,
      reference: `SOL-2026-${(index + 1).toString().padStart(4, '0')}`,
      typeSollicitation,
      statut,
      priorite:
        typeSollicitation === 'RECLAMATION'
          ? 'HAUTE'
          : typeSollicitation === 'INFORMATION'
            ? 'BASSE'
            : 'NORMALE',
      cabinetKey: cabinet.key,
      campagneKey:
        typeSollicitation === 'INSCRIPTION_EVENEMENT'
          ? campagnes[index % campagnes.length].key
          : null,
      region: cabinet.region,
      objet: pick(random, OBJETS_SOLLICITATION[typeSollicitation]),
      message:
        'Bonjour, pourriez-vous revenir vers nous sur ce point ? Merci par avance. Bien cordialement.',
      reponse: resolue
        ? 'Réponse apportée par le middle-office, dossier clos avec l’accord du cabinet.'
        : '',
      heuresDepuisOuverture,
      heuresAvantEcheance: slaHeures - heuresDepuisOuverture,
      horsSla,
      heuresDepuisResolution: resolue
        ? Math.max(0, heuresDepuisOuverture - Math.round(between(random, 1, 40)))
        : null,
    };
  });
};

export type RetrocessionSeed = {
  key: string;
  libelle: string;
  cabinetKey: string;
  produitCode: string;
  mois: MoisSeed;
  assiette: number;
  taux: number;
  montantBrut: number;
  montantNet: number;
  statut: 'A_PAYER' | 'PAYEE' | 'SUSPENDUE';
  joursDepuisPaiement: number | null;
  referenceReglement: string;
};

// Dérivée de la table d'encours et non tirée au hasard: la rétrocession d'un mois doit
// se retrouver dans l'encours de ce mois, sans quoi la démonstration ne tient pas devant
// un directeur financier. Un cabinet en décollecte voit sa rétrocession suspendue.
export const buildRetrocessions = (
  encours: EncoursSeed[],
  cabinets: CabinetSeed[],
): RetrocessionSeed[] => {
  const parCle = new Map(cabinets.map((cabinet) => [cabinet.key, cabinet]));
  const tauxParProduit = new Map(PRODUITS.map((produit) => [produit.code, produit.taux]));
  const dernierMois = encours.at(-1)?.mois.premierJour;

  return encours.map((ligne, index) => {
    const cabinet = parCle.get(ligne.cabinetKey);
    const taux = tauxParProduit.get(ligne.produitCode) ?? 0.8;
    const assiette = ligne.encoursFinMois;
    const montantBrut = Math.round((assiette * taux) / 100 / 12);
    // Les rachats du mois viennent en reprise: c'est ce qui fait diverger brut et net,
    // et ce qui rend un mois de décollecte visible sur la ligne de rétrocession.
    const reprise = Math.round((ligne.rachats * taux) / 100 / 12);
    const enCours = ligne.mois.premierJour === dernierMois;

    return {
      key: `retrocession-${ligne.key}`,
      libelle: `${cabinet?.nom ?? ligne.cabinetKey} - ${ligne.mois.annee}-${ligne.mois.mois
        .toString()
        .padStart(2, '0')} - ${ligne.produitCode}`,
      cabinetKey: ligne.cabinetKey,
      produitCode: ligne.produitCode,
      mois: ligne.mois,
      assiette,
      taux,
      montantBrut,
      montantNet: Math.max(0, montantBrut - reprise),
      statut:
        cabinet?.statutActivite === 'DECOLLECTE' && enCours
          ? 'SUSPENDUE'
          : enCours
            ? 'A_PAYER'
            : 'PAYEE',
      joursDepuisPaiement: enCours ? null : 15,
      referenceReglement: enCours
        ? ''
        : `REG-${ligne.mois.annee}${ligne.mois.mois.toString().padStart(2, '0')}-${(index + 1)
            .toString()
            .padStart(5, '0')}`,
    };
  });
};

// Le dépôt de pièces par le cabinet. Toutes les habilitations ne sont pas concernées:
// une formation DDA se déclare, une RC Pro et une immatriculation ORIAS se justifient.
export const statutValidationPiece = (
  type: HabilitationSeed['type'],
  index: number,
): 'NON_REQUISE' | 'A_VALIDER' | 'VALIDEE' | 'REJETEE' => {
  if (type === 'DDA' || type === 'LCB_FT') {
    return 'NON_REQUISE';
  }

  if (index % 7 === 0) {
    return 'A_VALIDER';
  }

  return index % 13 === 0 ? 'REJETEE' : 'VALIDEE';
};
