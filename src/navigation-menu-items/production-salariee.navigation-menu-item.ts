import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU_SALARIE,
  VIEW_PRODUCTION_SALARIEE,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0018-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconFileDescription',
  position: 6,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU_SALARIE,
  viewUniversalIdentifier: VIEW_PRODUCTION_SALARIEE,
});
