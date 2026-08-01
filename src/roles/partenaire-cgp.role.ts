import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineRole,
} from 'twenty-sdk/define';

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
    "Portail partenaire en lecture seule. Le cabinet ne voit que sa propre fiche, ses contrats et ses encours. Lancer `npm run rls:configure` après installation pour poser les prédicats.",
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
      objectUniversalIdentifier: PRODUIT_OBJECT_ID,
      canReadObjectRecords: true,
      canUpdateObjectRecords: false,
    },
  ],
});
