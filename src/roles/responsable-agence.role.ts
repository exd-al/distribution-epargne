import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineRole,
} from 'twenty-sdk/define';

import {
  identifiantPredicat,
  predicatPerimetre,
} from 'src/constants/cloisonnement';
import {
  AGENCE_CODE,
  CLIENT_CODE_AGENCE,
  COLLABORATEUR_CODE_AGENCE,
  CONTRAT_CODE_AGENCE,
  ENCOURS_CODE_AGENCE,
  ENTRETIEN_CODE_AGENCE,
  MEMBER_CODE_AGENCE,
  OBJECTIF_CODE_AGENCE,
  OPPORTUNITE_CODE_AGENCE,
  REMUNERATION_BASE,
  REMUNERATION_CODE_AGENCE,
  REMUNERATION_COMMENTAIRE,
  REMUNERATION_MONTANT,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
  OBJECTIF_OBJECT_ID,
  REMUNERATION_OBJECT_ID,
  CAMPAGNE_OBJECT_ID,
  CLIENT_FINAL_OBJECT_ID,
  COLLABORATEUR_OBJECT_ID,
  CONTRAT_OBJECT_ID,
  ENCOURS_MENSUEL_OBJECT_ID,
  ENTRETIEN_OBJECT_ID,
  PARTICIPATION_OBJECT_ID,
  PRODUIT_OBJECT_ID,
  ROLE_RESPONSABLE_AGENCE_ID,
} from 'src/constants/universal-identifiers';

export const ROLE_RESPONSABLE_AGENCE_LABEL = "Responsable d'agence";

// Même surface que le conseiller, ramenée à l'agence au lieu du portefeuille. Le
// responsable écrit sur la fiche de ses collaborateurs, parce que c'est lui qui constate
// une arrivée, un départ ou un changement d'affectation.
//
// Un responsable multi-agences n'est pas exprimable ici: le code d'agence porté par le
// membre est mono-valué, les codes étant de la donnée et non une énumération. Ce cas
// relève du rôle Directeur régional.
export default defineRole({
  universalIdentifier: ROLE_RESPONSABLE_AGENCE_ID,
  label: ROLE_RESPONSABLE_AGENCE_LABEL,
  description:
    "Encadrement d'une agence. Voit les clients, entretiens, opportunités et contrats de son agence, et gère la fiche de ses collaborateurs.",
  icon: 'IconBuildingStore',
  canBeAssignedToUsers: true,
  canUpdateAllSettings: false,
  canReadAllObjectRecords: false,
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  objectPermissions: [
    {
      objectUniversalIdentifier: CLIENT_FINAL_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: ENTRETIEN_OBJECT_ID,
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
      objectUniversalIdentifier: COLLABORATEUR_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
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
      objectUniversalIdentifier: AGENCE_OBJECT_ID,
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
      objectUniversalIdentifier: CAMPAGNE_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: REMUNERATION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
  ],
  // Le responsable pilote l'atteinte de son équipe, pas sa paie: il voit le taux, jamais
  // le montant. Masquer le champ est plus sûr que compter sur la discipline d'affichage.
  fieldPermissions: [
    {
      objectUniversalIdentifier: REMUNERATION_OBJECT_ID,
      fieldUniversalIdentifier: REMUNERATION_MONTANT,
      canReadFieldValue: false,
      canUpdateFieldValue: false,
    },
    {
      objectUniversalIdentifier: REMUNERATION_OBJECT_ID,
      fieldUniversalIdentifier: REMUNERATION_BASE,
      canReadFieldValue: false,
      canUpdateFieldValue: false,
    },
    {
      objectUniversalIdentifier: REMUNERATION_OBJECT_ID,
      fieldUniversalIdentifier: REMUNERATION_COMMENTAIRE,
      canReadFieldValue: false,
      canUpdateFieldValue: false,
    },
  ],
  rowLevelPermissionPredicates: [
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_RESPONSABLE_AGENCE_ID, 1),
      objectUniversalIdentifier: CLIENT_FINAL_OBJECT_ID,
      fieldUniversalIdentifier: CLIENT_CODE_AGENCE,
      perimetreFieldUniversalIdentifier: MEMBER_CODE_AGENCE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_RESPONSABLE_AGENCE_ID, 2),
      objectUniversalIdentifier: ENTRETIEN_OBJECT_ID,
      fieldUniversalIdentifier: ENTRETIEN_CODE_AGENCE,
      perimetreFieldUniversalIdentifier: MEMBER_CODE_AGENCE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_RESPONSABLE_AGENCE_ID, 3),
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
      fieldUniversalIdentifier: OPPORTUNITE_CODE_AGENCE,
      perimetreFieldUniversalIdentifier: MEMBER_CODE_AGENCE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_RESPONSABLE_AGENCE_ID, 4),
      objectUniversalIdentifier: CONTRAT_OBJECT_ID,
      fieldUniversalIdentifier: CONTRAT_CODE_AGENCE,
      perimetreFieldUniversalIdentifier: MEMBER_CODE_AGENCE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_RESPONSABLE_AGENCE_ID, 5),
      objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
      fieldUniversalIdentifier: ENCOURS_CODE_AGENCE,
      perimetreFieldUniversalIdentifier: MEMBER_CODE_AGENCE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_RESPONSABLE_AGENCE_ID, 6),
      objectUniversalIdentifier: COLLABORATEUR_OBJECT_ID,
      fieldUniversalIdentifier: COLLABORATEUR_CODE_AGENCE,
      perimetreFieldUniversalIdentifier: MEMBER_CODE_AGENCE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_RESPONSABLE_AGENCE_ID, 7),
      objectUniversalIdentifier: AGENCE_OBJECT_ID,
      fieldUniversalIdentifier: AGENCE_CODE,
      perimetreFieldUniversalIdentifier: MEMBER_CODE_AGENCE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_RESPONSABLE_AGENCE_ID, 8),
      objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
      fieldUniversalIdentifier: OBJECTIF_CODE_AGENCE,
      perimetreFieldUniversalIdentifier: MEMBER_CODE_AGENCE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_RESPONSABLE_AGENCE_ID, 9),
      objectUniversalIdentifier: REMUNERATION_OBJECT_ID,
      fieldUniversalIdentifier: REMUNERATION_CODE_AGENCE,
      perimetreFieldUniversalIdentifier: MEMBER_CODE_AGENCE,
    }),
  ],
});
