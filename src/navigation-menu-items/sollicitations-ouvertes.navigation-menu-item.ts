import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU,
  VIEW_SOLLICITATIONS_OUVERTES,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0026-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconMessageQuestion',
  position: 11,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_SOLLICITATIONS_OUVERTES,
});
