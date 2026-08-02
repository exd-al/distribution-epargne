import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineRole,
} from 'twenty-sdk/define';

import {
  identifiantPredicat,
  predicatPerimetre,
} from 'src/constants/cloisonnement';
import {
  CLIENT_MATRICULE_CONSEILLER,
  CONTRAT_MATRICULE_CONSEILLER,
  OBJECTIF_MATRICULE_CONSEILLER,
  REMUNERATION_MATRICULE_CONSEILLER,
  ENTRETIEN_MATRICULE_CONSEILLER,
  MEMBER_MATRICULE,
  OPPORTUNITE_MATRICULE_CONSEILLER,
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
  ROLE_CONSEILLER_SALARIE_ID,
} from 'src/constants/universal-identifiers';

export const ROLE_CONSEILLER_SALARIE_LABEL = 'Conseiller salarié';

// Le mur entre les deux réseaux est posé au niveau des objets, pas des lignes: le
// conseiller salarié n'a aucun accès à company, person, visite, convention ni
// habilitation. C'est délibéré et c'est ce qui rend ce rôle utilisable sans licence
// Enterprise, là où séparer les deux populations dans un objet unique aurait exigé un
// prédicat. Le cloisonnement ligne à ligne ne sert plus qu'à séparer les conseillers
// entre eux.
export default defineRole({
  universalIdentifier: ROLE_CONSEILLER_SALARIE_ID,
  label: ROLE_CONSEILLER_SALARIE_LABEL,
  description:
    "Conseiller du réseau salarié. Gère son propre portefeuille de clients, ses entretiens et ses opportunités de souscription. Le réseau de cabinets CGP lui est invisible.",
  icon: 'IconUser',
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
      objectUniversalIdentifier: PARTICIPATION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    // La production et les encours sont écrits par le SI, jamais dans le CRM.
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
    // Référentiels, visibles en entier: le trombinoscope du réseau et le catalogue.
    {
      objectUniversalIdentifier: AGENCE_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: COLLABORATEUR_OBJECT_ID,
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
      canUpdateObjectRecords: false,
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
  // Aucun de ces objets ne porte de relation vers le membre du workspace: le
  // rattachement passe par le collaborateur. On ne peut donc pas doubler ces prédicats
  // scalaires d'un prédicat relationnel toujours résolu, et un conseiller dont le
  // matricule serait vide verrait tout. C'est ce que `npm run cloisonnement:verifier`
  // détecte, et la seule parade tant que le rattachement n'est pas direct.
  rowLevelPermissionPredicates: [
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_CONSEILLER_SALARIE_ID, 1),
      objectUniversalIdentifier: CLIENT_FINAL_OBJECT_ID,
      fieldUniversalIdentifier: CLIENT_MATRICULE_CONSEILLER,
      perimetreFieldUniversalIdentifier: MEMBER_MATRICULE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_CONSEILLER_SALARIE_ID, 2),
      objectUniversalIdentifier: ENTRETIEN_OBJECT_ID,
      fieldUniversalIdentifier: ENTRETIEN_MATRICULE_CONSEILLER,
      perimetreFieldUniversalIdentifier: MEMBER_MATRICULE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_CONSEILLER_SALARIE_ID, 3),
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
      fieldUniversalIdentifier: OPPORTUNITE_MATRICULE_CONSEILLER,
      perimetreFieldUniversalIdentifier: MEMBER_MATRICULE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_CONSEILLER_SALARIE_ID, 4),
      objectUniversalIdentifier: CONTRAT_OBJECT_ID,
      fieldUniversalIdentifier: CONTRAT_MATRICULE_CONSEILLER,
      perimetreFieldUniversalIdentifier: MEMBER_MATRICULE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_CONSEILLER_SALARIE_ID, 5),
      objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
      fieldUniversalIdentifier: OBJECTIF_MATRICULE_CONSEILLER,
      perimetreFieldUniversalIdentifier: MEMBER_MATRICULE,
    }),
    predicatPerimetre({
      universalIdentifier: identifiantPredicat(ROLE_CONSEILLER_SALARIE_ID, 6),
      objectUniversalIdentifier: REMUNERATION_OBJECT_ID,
      fieldUniversalIdentifier: REMUNERATION_MATRICULE_CONSEILLER,
      perimetreFieldUniversalIdentifier: MEMBER_MATRICULE,
    }),
  ],
});
