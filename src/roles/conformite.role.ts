import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineRole,
} from 'twenty-sdk/define';

import {
  CONTRAT_OBJECT_ID,
  CONVENTION_OBJECT_ID,
  DEMANDE_OBJECT_ID,
  ENCOURS_MENSUEL_OBJECT_ID,
  HABILITATION_OBJECT_ID,
  PRODUIT_OBJECT_ID,
  RETROCESSION_OBJECT_ID,
  ROLE_CONFORMITE_ID,
  SOLLICITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export const ROLE_CONFORMITE_LABEL = 'Conformité';

// Middle-office de la distribution CGP: il instruit les demandes, valide les pièces
// déposées et tient conventions et habilitations à jour.
//
// Aucun cloisonnement par ligne: la conformité est nationale, elle doit voir un dossier
// quelle que soit sa région pour arbitrer un agrément ou une pièce.
//
// Le réseau salarié lui est en revanche entièrement fermé — clients, entretiens,
// collaborateurs, agences, objectifs, rémunérations. C'est un métier CGP, et le mur passe
// par l'absence de permission d'objet, qui ne demande aucune licence Enterprise.
export default defineRole({
  universalIdentifier: ROLE_CONFORMITE_ID,
  label: ROLE_CONFORMITE_LABEL,
  description:
    "Instruction des demandes, validation des pièces de conformité et tenue des conventions et habilitations, sur l'ensemble du réseau CGP.",
  icon: 'IconScale',
  canBeAssignedToUsers: true,
  canUpdateAllSettings: false,
  canReadAllObjectRecords: false,
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  objectPermissions: [
    {
      objectUniversalIdentifier: DEMANDE_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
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
      objectUniversalIdentifier: CONVENTION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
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
    {
      objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: RETROCESSION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
  ],
});
