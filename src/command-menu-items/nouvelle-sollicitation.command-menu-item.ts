import { defineCommandMenuItem } from 'twenty-sdk/define';

import {
  CMD_NOUVELLE_SOLLICITATION,
  FC_FORMULAIRE_SOLLICITATION,
} from 'src/constants/view-ids';

export default defineCommandMenuItem({
  universalIdentifier: CMD_NOUVELLE_SOLLICITATION,
  label: 'Nouvelle sollicitation',
  shortLabel: 'Sollicitation',
  isPinned: false,
  availabilityType: 'GLOBAL',
  frontComponentUniversalIdentifier: FC_FORMULAIRE_SOLLICITATION,
});
