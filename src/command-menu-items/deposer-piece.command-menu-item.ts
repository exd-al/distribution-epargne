import { defineCommandMenuItem } from 'twenty-sdk/define';

import {
  CMD_DEPOSER_PIECE,
  FC_DEPOT_CONFORMITE,
} from 'src/constants/view-ids';

export default defineCommandMenuItem({
  universalIdentifier: CMD_DEPOSER_PIECE,
  label: 'Déposer une pièce de conformité',
  shortLabel: 'Déposer une pièce',
  isPinned: false,
  availabilityType: 'GLOBAL',
  frontComponentUniversalIdentifier: FC_DEPOT_CONFORMITE,
});
