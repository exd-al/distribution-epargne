import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU,
  VIEW_DEMANDES_A_INSTRUIRE,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0023-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconFileImport',
  position: 8,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_DEMANDES_A_INSTRUIRE,
});
