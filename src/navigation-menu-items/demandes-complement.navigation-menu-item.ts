import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU,
  VIEW_DEMANDES_COMPLEMENT,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0024-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconMailForward',
  position: 9,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_DEMANDES_COMPLEMENT,
});
