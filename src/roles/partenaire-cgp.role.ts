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
  DEMANDE_NOTE_INSTRUCTION,
  DEMANDE_PARTENAIRE_USER,
  ENCOURS_PARTENAIRE_USER,
  CONVENTION_PARTENAIRE_USER,
  HABILITATION_PARTENAIRE_USER,
  PARTICIPATION_PARTENAIRE_USER,
  RETROCESSION_PARTENAIRE_USER,
  SOLLICITATION_PARTENAIRE_USER,
} from 'src/constants/field-ids';
import {
  CONTRAT_OBJECT_ID,
  CONVENTION_OBJECT_ID,
  DEMANDE_OBJECT_ID,
  ENCOURS_MENSUEL_OBJECT_ID,
  HABILITATION_OBJECT_ID,
  PARTICIPATION_OBJECT_ID,
  PRODUIT_OBJECT_ID,
  RETROCESSION_OBJECT_ID,
  ROLE_PARTENAIRE_ID,
  SOLLICITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

// Repris par configure-rls.ts, qui retrouve le rôle par son libellé.
export const ROLE_PARTENAIRE_LABEL = 'Partenaire CGP';

// Espace CGP en self-service: le cabinet consulte son portefeuille et agit sur son propre
// dossier. Il dépose une demande, ouvre une sollicitation, téléverse une pièce de
// conformité et s'inscrit à une campagne; il ne touche ni à sa fiche, ni à sa production,
// ni à ses commissions, qui viennent du siège ou du SI.
//
// Les visites et le contenu des campagnes restent internes: ce sont des données
// d'animation, pas des données partenaire.
export default defineRole({
  universalIdentifier: ROLE_PARTENAIRE_ID,
  label: ROLE_PARTENAIRE_LABEL,
  description:
    "Espace CGP en self-service. Le cabinet ne voit que son propre dossier et y dépose ses demandes, ses sollicitations et ses pièces de conformité. Le cloisonnement exige une licence Twenty Enterprise.",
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
    {
      objectUniversalIdentifier: DEMANDE_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
    {
      objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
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
      objectUniversalIdentifier: PARTICIPATION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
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
    {
      objectUniversalIdentifier: CONVENTION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
      canSoftDeleteObjectRecords: false,
      canDestroyObjectRecords: false,
    },
  ],
  // La note d'instruction est le raisonnement interne du middle-office; `messageAuCabinet`
  // est le seul texte destiné au CGP. Masquer le champ vaut mieux que compter sur la
  // discipline de saisie.
  fieldPermissions: [
    {
      objectUniversalIdentifier: DEMANDE_OBJECT_ID,
      fieldUniversalIdentifier: DEMANDE_NOTE_INSTRUCTION,
      canReadFieldValue: false,
      canUpdateFieldValue: false,
    },
  ],
  // Le référentiel produit reste visible en entier: c'est un catalogue, pas une donnée
  // de portefeuille. Tout le reste est ramené au cabinet rattaché à l'utilisateur.
  //
  // Conventions et participations font exception faute de pivot `partenaireUser` sur ces
  // deux objets: elles restent aujourd'hui visibles au-delà du cabinet, à corriger par une
  // dénormalisation avant toute ouverture du portail à plusieurs cabinets réels.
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
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_PARTENAIRE_ID, 4),
      objectUniversalIdentifier: DEMANDE_OBJECT_ID,
      fieldUniversalIdentifier: DEMANDE_PARTENAIRE_USER,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_PARTENAIRE_ID, 5),
      objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
      fieldUniversalIdentifier: SOLLICITATION_PARTENAIRE_USER,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_PARTENAIRE_ID, 6),
      objectUniversalIdentifier: RETROCESSION_OBJECT_ID,
      fieldUniversalIdentifier: RETROCESSION_PARTENAIRE_USER,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_PARTENAIRE_ID, 7),
      objectUniversalIdentifier: HABILITATION_OBJECT_ID,
      fieldUniversalIdentifier: HABILITATION_PARTENAIRE_USER,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_PARTENAIRE_ID, 8),
      objectUniversalIdentifier: CONVENTION_OBJECT_ID,
      fieldUniversalIdentifier: CONVENTION_PARTENAIRE_USER,
    }),
    predicatMembreCourant({
      universalIdentifier: identifiantPredicat(ROLE_PARTENAIRE_ID, 9),
      objectUniversalIdentifier: PARTICIPATION_OBJECT_ID,
      fieldUniversalIdentifier: PARTICIPATION_PARTENAIRE_USER,
    }),
  ],
});
