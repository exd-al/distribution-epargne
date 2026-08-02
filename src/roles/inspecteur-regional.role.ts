import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineRole,
} from 'twenty-sdk/define';

import {
  identifiantPredicat,
  predicatMembreCourant,
} from 'src/constants/cloisonnement';
import {
  COMPANY_INSPECTEUR,
  CONTRAT_INSPECTEUR,
  ENCOURS_INSPECTEUR,
  VISITE_INSPECTEUR,
} from 'src/constants/field-ids';
import {
  CAMPAGNE_OBJECT_ID,
  CONTRAT_OBJECT_ID,
  CONVENTION_OBJECT_ID,
  ENCOURS_MENSUEL_OBJECT_ID,
  HABILITATION_OBJECT_ID,
  PARTICIPATION_OBJECT_ID,
  PRODUIT_OBJECT_ID,
  ROLE_INSPECTEUR_ID,
  VISITE_OBJECT_ID,
} from 'src/constants/universal-identifiers';

// Repris par configure-rls.ts, qui retrouve le rôle par son libellé.
export const ROLE_INSPECTEUR_LABEL = 'Inspecteur régional';

// Animateur d'un portefeuille de cabinets. Il ne voit que les cabinets dont il est
// l'inspecteur, ainsi que leurs contrats, encours et visites. Le référentiel produit
// et les campagnes restent visibles de tous: ce sont des données de siège.
export default defineRole({
  universalIdentifier: ROLE_INSPECTEUR_ID,
  label: ROLE_INSPECTEUR_LABEL,
  description:
    "Animation d'un portefeuille régional de cabinets. Accès limité aux cabinets dont l'utilisateur est l'inspecteur, et à leurs contrats, encours et visites. Le cloisonnement exige une licence Twenty Enterprise.",
  icon: 'IconUserStar',
  canBeAssignedToUsers: true,
  canUpdateAllSettings: false,
  canReadAllObjectRecords: false,
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  objectPermissions: [
    {
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: VISITE_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: CONTRAT_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: CONVENTION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: HABILITATION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: CAMPAGNE_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: PARTICIPATION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: PRODUIT_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
  ],
  // Conventions, habilitations et participations ne sont pas cloisonnées ligne à ligne:
  // elles n'existent que rattachées à un cabinet, lui-même déjà hors périmètre.
  rowLevelPermissionPredicates: [
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_INSPECTEUR_ID, 1),
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      fieldUniversalIdentifier: COMPANY_INSPECTEUR,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_INSPECTEUR_ID, 2),
      objectUniversalIdentifier: VISITE_OBJECT_ID,
      fieldUniversalIdentifier: VISITE_INSPECTEUR,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_INSPECTEUR_ID, 3),
      objectUniversalIdentifier: CONTRAT_OBJECT_ID,
      fieldUniversalIdentifier: CONTRAT_INSPECTEUR,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_INSPECTEUR_ID, 4),
      objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
      fieldUniversalIdentifier: ENCOURS_INSPECTEUR,
    }),
  ],
});
