// Valeurs des champs SELECT, partagées entre les définitions d'objets et les scripts.

export const SEGMENTS = ['OR', 'ARGENT', 'BRONZE', 'PROSPECT'] as const;
export const STATUTS_ACTIVITE = [
  'EN_AGREMENT',
  'ACTIF',
  'DORMANT',
  'DECOLLECTE',
] as const;
export const STATUTS_CONVENTION = [
  'EN_SIGNATURE',
  'ACTIVE',
  'SUSPENDUE',
  'RESILIEE',
] as const;
export const GAMMES_AUTORISEES = [
  'ASSURANCE_VIE',
  'PER',
  'CAPITALISATION',
  'SCPI',
] as const;
export const TYPES_HABILITATION = [
  'ORIAS',
  'RC_PRO',
  'DDA',
  'LCB_FT',
] as const;
export const STATUTS_HABILITATION = [
  'VALIDE',
  'A_RENOUVELER',
  'EXPIREE',
] as const;
export const FAMILLES_PRODUIT = [
  'ASSURANCE_VIE',
  'PER',
  'CAPITALISATION',
  'SCPI',
] as const;
export const STATUTS_PRODUIT = ['COMMERCIALISE', 'FERME'] as const;
export const MODES_GESTION = ['LIBRE', 'PILOTEE', 'HORIZON'] as const;
export const STATUTS_CONTRAT = [
  'EN_SOUSCRIPTION',
  'ACTIF',
  'RACHETE',
  'RESILIE',
] as const;
export const TYPES_CAMPAGNE = [
  'WEBINAIRE',
  'ROADSHOW',
  'INCENTIVE',
  'PETIT_DEJEUNER',
] as const;
export const STATUTS_CAMPAGNE = [
  'PLANIFIEE',
  'EN_COURS',
  'TERMINEE',
  'ANNULEE',
] as const;
export const STATUTS_PARTICIPATION = [
  'INVITE',
  'INSCRIT',
  'PRESENT',
  'ABSENT',
] as const;
export const CANAUX_VISITE = ['PHYSIQUE', 'VISIO', 'TELEPHONE'] as const;

export type Segment = (typeof SEGMENTS)[number];
export type StatutActivite = (typeof STATUTS_ACTIVITE)[number];
export type FamilleProduit = (typeof FAMILLES_PRODUIT)[number];
export type TypeHabilitation = (typeof TYPES_HABILITATION)[number];
export type StatutContrat = (typeof STATUTS_CONTRAT)[number];
export type CanalVisite = (typeof CANAUX_VISITE)[number];
