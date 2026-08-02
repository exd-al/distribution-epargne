import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_ESPACE_CGP,
  PAGE_LAYOUT_ESPACE_CGP,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0032-4000-8000-000000000000',
  type: NavigationMenuItemType.PAGE_LAYOUT,
  name: 'Mon espace',
  icon: 'IconHome',
  position: 0,
  folderUniversalIdentifier: NAV_FOLDER_ESPACE_CGP,
  pageLayoutUniversalIdentifier: PAGE_LAYOUT_ESPACE_CGP,
});
