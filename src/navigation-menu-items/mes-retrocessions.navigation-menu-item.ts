import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_ESPACE_CGP,
  VIEW_MES_RETROCESSIONS,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0031-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconCoins',
  position: 3,
  folderUniversalIdentifier: NAV_FOLDER_ESPACE_CGP,
  viewUniversalIdentifier: VIEW_MES_RETROCESSIONS,
});
