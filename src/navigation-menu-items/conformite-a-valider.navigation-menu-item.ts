import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU,
  VIEW_CONFORMITE_A_VALIDER,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0025-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconFileCheck',
  position: 10,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_CONFORMITE_A_VALIDER,
});
