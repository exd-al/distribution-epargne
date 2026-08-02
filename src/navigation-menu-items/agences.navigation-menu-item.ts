import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU_SALARIE,
  VIEW_AGENCES,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0012-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconBuildingStore',
  position: 0,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU_SALARIE,
  viewUniversalIdentifier: VIEW_AGENCES,
});
