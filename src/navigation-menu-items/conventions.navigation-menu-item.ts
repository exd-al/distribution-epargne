import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_RESEAU, VIEW_CONVENTIONS } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0007-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconFileCertificate',
  position: 6,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_CONVENTIONS,
});
