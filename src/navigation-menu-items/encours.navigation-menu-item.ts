import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_PILOTAGE, VIEW_ENCOURS } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0010-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconChartLine',
  position: 2,
  folderUniversalIdentifier: NAV_FOLDER_PILOTAGE,
  viewUniversalIdentifier: VIEW_ENCOURS,
});
