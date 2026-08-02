import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU_SALARIE,
  VIEW_CLIENTS_SANS_CONTACT,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0017-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconPhoneCall',
  position: 5,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU_SALARIE,
  viewUniversalIdentifier: VIEW_CLIENTS_SANS_CONTACT,
});
