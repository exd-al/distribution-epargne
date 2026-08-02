import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU_SALARIE,
  VIEW_ALERTES_ATTEINTE,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0022-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconAlertTriangle',
  position: 9,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU_SALARIE,
  viewUniversalIdentifier: VIEW_ALERTES_ATTEINTE,
});
