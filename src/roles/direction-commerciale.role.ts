import { defineRole } from 'twenty-sdk/define';

import { ROLE_DIRECTION_ID } from 'src/constants/universal-identifiers';

export const ROLE_DIRECTION_LABEL = 'Direction commerciale';

// Vue consolidée du réseau, sans cloisonnement.
export default defineRole({
  universalIdentifier: ROLE_DIRECTION_ID,
  label: ROLE_DIRECTION_LABEL,
  description:
    "Pilotage national du réseau de distribution: accès à l'ensemble des cabinets, contrats, encours et campagnes.",
  icon: 'IconChartBar',
  canBeAssignedToUsers: true,
  canUpdateAllSettings: false,
  canReadAllObjectRecords: true,
  canUpdateAllObjectRecords: true,
  canSoftDeleteAllObjectRecords: true,
  canDestroyAllObjectRecords: false,
});
