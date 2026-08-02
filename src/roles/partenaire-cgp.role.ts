import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineRole,
} from 'twenty-sdk/define';

import {
  identifiantPredicat,
  predicatMembreCourant,
} from 'src/constants/cloisonnement';
import {
  COMPANY_PARTENAIRE_USER,
  CONTRAT_PARTENAIRE_USER,
  ENCOURS_PARTENAIRE_USER,
} from 'src/constants/field-ids';
import {
  CONTRAT_OBJECT_ID,
  ENCOURS_MENSUEL_OBJECT_ID,
  PRODUIT_OBJECT_ID,
  ROLE_PARTENAIRE_ID,
} from 'src/constants/universal-identifiers';

// Repris par configure-rls.ts, qui retrouve le rôle par son libellé.
export const ROLE_PARTENAIRE_LABEL = 'Partenaire CGP';

// Portail partenaire: le cabinet consulte son propre portefeuille et rien d'autre.
// Les visites, campagnes, conventions et habilitations restent internes: ce sont des
// données d'animation et de conformité, pas des données partenaire.
// Tout est en lecture seule, la production reste faite dans l'extranet de souscription.
export default defineRole({
  universalIdentifier: ROLE_PARTENAIRE_ID,
  label: ROLE_PARTENAIRE_LABEL,
  description:
    "Portail partenaire en lecture seule. Le cabinet ne voit que sa propre fiche, ses contrats et ses encours. Le cloisonnement exige une licence Twenty Enterprise.",
  icon: 'IconUserShield',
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
      canUpdateObjectRecords: false,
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
      objectUniversalIdentifier: PRODUIT_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
  ],
  // Le référentiel produit reste visible en entier: c'est un catalogue, pas une donnée
  // de portefeuille. Tout le reste est ramené au cabinet rattaché à l'utilisateur.
  rowLevelPermissionPredicates: [
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_PARTENAIRE_ID, 1),
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      fieldUniversalIdentifier: COMPANY_PARTENAIRE_USER,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_PARTENAIRE_ID, 2),
      objectUniversalIdentifier: CONTRAT_OBJECT_ID,
      fieldUniversalIdentifier: CONTRAT_PARTENAIRE_USER,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_PARTENAIRE_ID, 3),
      objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
      fieldUniversalIdentifier: ENCOURS_PARTENAIRE_USER,
    }),
  ],
});
