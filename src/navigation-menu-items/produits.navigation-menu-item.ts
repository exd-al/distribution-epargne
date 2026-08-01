import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_PILOTAGE, VIEW_PRODUITS } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0011-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconPackage',
  position: 3,
  folderUniversalIdentifier: NAV_FOLDER_PILOTAGE,
  viewUniversalIdentifier: VIEW_PRODUITS,
});
