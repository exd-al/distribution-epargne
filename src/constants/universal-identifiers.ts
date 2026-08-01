export const APP_DISPLAY_NAME = 'Distribution Épargne';
export const APP_DESCRIPTION =
  "Animation et pilotage d'un réseau de distribution d'assurance vie et d'épargne retraite (cabinets CGP, courtiers, réseaux partenaires).";

export const APPLICATION_UNIVERSAL_IDENTIFIER =
  'ca1ac000-0000-4000-8000-000000000001';
export const DEFAULT_ROLE_UNIVERSAL_IDENTIFIER =
  'ca1ac000-0000-4000-8000-000000000002';

// Objects. Field identifiers live next to their object definition.
export const CONVENTION_OBJECT_ID = 'ca1ac001-0000-4000-8000-000000000000';
export const HABILITATION_OBJECT_ID = 'ca1ac002-0000-4000-8000-000000000000';
export const PRODUIT_OBJECT_ID = 'ca1ac003-0000-4000-8000-000000000000';
export const CONTRAT_OBJECT_ID = 'ca1ac004-0000-4000-8000-000000000000';
export const ENCOURS_MENSUEL_OBJECT_ID = 'ca1ac005-0000-4000-8000-000000000000';
export const CAMPAGNE_OBJECT_ID = 'ca1ac006-0000-4000-8000-000000000000';
export const PARTICIPATION_OBJECT_ID = 'ca1ac007-0000-4000-8000-000000000000';
export const VISITE_OBJECT_ID = 'ca1ac008-0000-4000-8000-000000000000';

// Roles
export const ROLE_DIRECTION_ID = 'ca1acf03-0000-4000-8000-000000000001';
export const ROLE_INSPECTEUR_ID = 'ca1acf03-0000-4000-8000-000000000002';
export const ROLE_PARTENAIRE_ID = 'ca1acf03-0000-4000-8000-000000000003';

// Régions commerciales, partagées entre le cabinet et les campagnes d'animation.
// Les identifiants d'option sont propres à chaque champ, seules les valeurs sont communes.
export const REGIONS = [
  { value: 'IDF', label: 'Île-de-France', color: 'blue' },
  { value: 'NORD_OUEST', label: 'Nord-Ouest', color: 'turquoise' },
  { value: 'GRAND_EST', label: 'Grand Est', color: 'purple' },
  { value: 'AURA', label: 'Auvergne-Rhône-Alpes', color: 'orange' },
  { value: 'SUD_OUEST', label: 'Sud-Ouest', color: 'yellow' },
  { value: 'MEDITERRANEE', label: 'Méditerranée', color: 'red' },
] as const;

export type RegionValue = (typeof REGIONS)[number]['value'];
