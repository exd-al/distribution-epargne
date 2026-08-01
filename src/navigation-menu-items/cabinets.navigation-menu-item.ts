import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_RESEAU, VIEW_CABINETS } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0001-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconBuildingBank',
  position: 0,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_CABINETS,
});
