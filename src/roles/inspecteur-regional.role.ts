import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineRole,
} from 'twenty-sdk/define';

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
// Les prédicats de cloisonnement ne passent pas par le manifeste, ils sont posés
// par `npm run rls:configure` après l'installation.
export default defineRole({
  universalIdentifier: ROLE_INSPECTEUR_ID,
  label: ROLE_INSPECTEUR_LABEL,
  description:
    "Animation d'un portefeuille régional de cabinets. Accès limité aux cabinets dont l'utilisateur est l'inspecteur, et à leurs contrats, encours et visites. Lancer `npm run rls:configure` après installation pour poser les prédicats.",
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
    },
    {
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: VISITE_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: CONTRAT_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
    },
    {
      objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
    },
    {
      objectUniversalIdentifier: CONVENTION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
    },
    {
      objectUniversalIdentifier: HABILITATION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: CAMPAGNE_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
    },
    {
      objectUniversalIdentifier: PARTICIPATION_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: true,
    },
    {
      objectUniversalIdentifier: PRODUIT_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
    },
  ],
});
