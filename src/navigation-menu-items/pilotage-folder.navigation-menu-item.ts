import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_PILOTAGE } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: NAV_FOLDER_PILOTAGE,
  type: NavigationMenuItemType.FOLDER,
  name: 'Pilotage',
  icon: 'IconChartBar',
  color: 'purple',
  position: -1,
});
