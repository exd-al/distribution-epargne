import { defineRole } from 'twenty-sdk/define';

import { ROLE_DIRECTION_ID } from 'src/constants/universal-identifiers';

export const ROLE_DIRECTION_LABEL = 'Direction commerciale';

// Vue consolidée du réseau, sans cloisonnement. Les droits passent par les quatre booléens
// globaux et non par des permissions d'objet: demandes, sollicitations et rétrocessions y
// entrent sans déclaration supplémentaire, comme tous les objets ajoutés avant elles.
export default defineRole({
  universalIdentifier: ROLE_DIRECTION_ID,
  label: ROLE_DIRECTION_LABEL,
  description:
    "Pilotage national du réseau de distribution: accès à l'ensemble des cabinets, contrats, encours, campagnes, demandes, sollicitations et rétrocessions.",
  icon: 'IconChartBar',
  canBeAssignedToUsers: true,
  canUpdateAllSettings: false,
  canReadAllObjectRecords: true,
  canUpdateAllObjectRecords: true,
  canSoftDeleteAllObjectRecords: true,
  canDestroyAllObjectRecords: false,
});
