import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU,
  VIEW_RETROCESSIONS_A_PAYER,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0028-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconCoins',
  position: 13,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_RETROCESSIONS_A_PAYER,
});
