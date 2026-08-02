import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineRole,
} from 'twenty-sdk/define';

import {
  identifiantPredicat,
  predicatPerimetre,
} from 'src/constants/cloisonnement';
import {
  AGENCE_REGION,
  CLIENT_REGION,
  COLLABORATEUR_REGION,
  COMPANY_REGION,
  CONTRAT_REGION,
  DEMANDE_REGION,
  ENCOURS_REGION,
  ENTRETIEN_REGION,
  HABILITATION_REGION,
  MEMBER_PERIMETRE_REGIONS,
  OBJECTIF_REGION,
  REMUNERATION_REGION,
  RETROCESSION_REGION,
  SOLLICITATION_REGION,
  OPPORTUNITE_REGION,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
  OBJECTIF_OBJECT_ID,
  REMUNERATION_OBJECT_ID,
  CAMPAGNE_OBJECT_ID,
  CLIENT_FINAL_OBJECT_ID,
  COLLABORATEUR_OBJECT_ID,
  CONTRAT_OBJECT_ID,
  CONVENTION_OBJECT_ID,
  DEMANDE_OBJECT_ID,
  ENCOURS_MENSUEL_OBJECT_ID,
  ENTRETIEN_OBJECT_ID,
  HABILITATION_OBJECT_ID,
  PARTICIPATION_OBJECT_ID,
  PRODUIT_OBJECT_ID,
  RETROCESSION_OBJECT_ID,
  ROLE_DIRECTEUR_REGIONAL_ID,
  SOLLICITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export const ROLE_DIRECTEUR_REGIONAL_LABEL = 'Directeur régional';

// Le seul rôle qui voit les deux réseaux, sur son territoire.
//
// Il ne remonte jamais la hiérarchie: chaque enregistrement porte sa région en dur et le
// membre porte la liste des siennes. Un prédicat dont la valeur du membre est une liste
// se comporte en appartenance, ce qui donne la couverture multi-régions sans le parcours
// d'organigramme que les prédicats ne savent pas faire.
//
// Une absence volontaire. Les visites ne portent pas de région: les inclure sans prédicat
// exposerait tout le réseau CGP, et les cloisonner exigerait de dénormaliser la région sur
// la visite, ce qui n'est pas fait tant que le besoin n'est pas confirmé. Les conventions
// n'en portent pas non plus, mais elles n'existent que rattachées à un cabinet, lui-même
// déjà hors périmètre. L'habilitation, elle, porte désormais sa région depuis le
// self-service CGP: elle est cloisonnée comme les autres.
export default defineRole({
  universalIdentifier: ROLE_DIRECTEUR_REGIONAL_ID,
  label: ROLE_DIRECTEUR_REGIONAL_LABEL,
  description:
    "Pilotage d'un territoire: agences, collaborateurs et clients du réseau salarié, cabinets partenaires et production, sur ses régions.",
  icon: 'IconMapPin',
  canBeAssignedToUsers: true,
  canUpdateAllSettings: false,
  canReadAllObjectRecords: false,
  canUpdateAllObjectRecords: false,
  canSoftDeleteAllObjectRecords: false,
  canDestroyAllObjectRecords: false,
  objectPermissions: [
    {
      objectUniversalIdentifier: AGENCE_OBJECT_ID,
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
      objectUniversalIdentifier: CLIENT_FINAL_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: ENTRETIEN_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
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
      objectUniversalIdentifier: CONVENTION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: HABILITATION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: PARTICIPATION_OBJECT_ID,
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
    {
      objectUniversalIdentifier: DEMANDE_OBJECT_ID,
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
  rowLevelPermissionPredicates: [
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 1),
      objectUniversalIdentifier: AGENCE_OBJECT_ID,
      fieldUniversalIdentifier: AGENCE_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 2),
      objectUniversalIdentifier: COLLABORATEUR_OBJECT_ID,
      fieldUniversalIdentifier: COLLABORATEUR_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 3),
      objectUniversalIdentifier: CLIENT_FINAL_OBJECT_ID,
      fieldUniversalIdentifier: CLIENT_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 4),
      objectUniversalIdentifier: ENTRETIEN_OBJECT_ID,
      fieldUniversalIdentifier: ENTRETIEN_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 5),
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
      fieldUniversalIdentifier: OPPORTUNITE_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 6),
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      fieldUniversalIdentifier: COMPANY_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 7),
      objectUniversalIdentifier: CONTRAT_OBJECT_ID,
      fieldUniversalIdentifier: CONTRAT_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 8),
      objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
      fieldUniversalIdentifier: ENCOURS_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 9),
      objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
      fieldUniversalIdentifier: OBJECTIF_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 10),
      objectUniversalIdentifier: REMUNERATION_OBJECT_ID,
      fieldUniversalIdentifier: REMUNERATION_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 11),
      objectUniversalIdentifier: DEMANDE_OBJECT_ID,
      fieldUniversalIdentifier: DEMANDE_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 12),
      objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
      fieldUniversalIdentifier: SOLLICITATION_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 13),
      objectUniversalIdentifier: RETROCESSION_OBJECT_ID,
      fieldUniversalIdentifier: RETROCESSION_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_DIRECTEUR_REGIONAL_ID, 14),
      objectUniversalIdentifier: HABILITATION_OBJECT_ID,
      fieldUniversalIdentifier: HABILITATION_REGION,
      perimetreFieldUniversalIdentifier: MEMBER_PERIMETRE_REGIONS,
    }),
  ],
});
