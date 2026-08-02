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
// Phase 2: réseau salarié et self-service CGP.
export const AGENCE_OBJECT_ID = 'ca1ac009-0000-4000-8000-000000000000';
export const COLLABORATEUR_OBJECT_ID = 'ca1ac00a-0000-4000-8000-000000000000';
export const CLIENT_FINAL_OBJECT_ID = 'ca1ac00b-0000-4000-8000-000000000000';
export const ENTRETIEN_OBJECT_ID = 'ca1ac00c-0000-4000-8000-000000000000';
export const OBJECTIF_OBJECT_ID = 'ca1ac00d-0000-4000-8000-000000000000';
export const REMUNERATION_OBJECT_ID = 'ca1ac00e-0000-4000-8000-000000000000';
export const DEMANDE_OBJECT_ID = 'ca1ac00f-0000-4000-8000-000000000000';
export const SOLLICITATION_OBJECT_ID = 'ca1ac010-0000-4000-8000-000000000000';
export const RETROCESSION_OBJECT_ID = 'ca1ac011-0000-4000-8000-000000000000';

// Index. Le dernier groupe reprend le rang de l'objet porteur.
export const INDEX_ENCOURS_CABINET_MOIS = 'ca1acf09-0005-4000-8000-000000000001';
export const INDEX_HABILITATION_EXPIRATION =
  'ca1acf09-0002-4000-8000-000000000001';
export const INDEX_OBJECTIF_PERIMETRE = 'ca1acf09-000d-4000-8000-000000000001';

// Roles
export const ROLE_DIRECTION_ID = 'ca1acf03-0000-4000-8000-000000000001';
export const ROLE_INSPECTEUR_ID = 'ca1acf03-0000-4000-8000-000000000002';
export const ROLE_PARTENAIRE_ID = 'ca1acf03-0000-4000-8000-000000000003';
export const ROLE_DIRECTEUR_REGIONAL_ID = 'ca1acf03-0000-4000-8000-000000000004';
export const ROLE_RESPONSABLE_AGENCE_ID = 'ca1acf03-0000-4000-8000-000000000005';
export const ROLE_CONSEILLER_SALARIE_ID = 'ca1acf03-0000-4000-8000-000000000006';
export const ROLE_CONFORMITE_ID = 'ca1acf03-0000-4000-8000-000000000007';
export const ROLE_FLUX_SI_ID = 'ca1acf03-0000-4000-8000-000000000008';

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

// Index du self-service CGP. Même convention: le deuxième groupe reprend le rang de
// l'objet porteur.
export const INDEX_DEMANDE_REFERENCE = 'ca1acf09-000f-4000-8000-000000000001';
export const INDEX_SOLLICITATION_REFERENCE =
  'ca1acf09-0010-4000-8000-000000000001';
export const INDEX_RETROCESSION_CABINET_MOIS =
  'ca1acf09-0011-4000-8000-000000000001';
