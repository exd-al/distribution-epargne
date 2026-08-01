import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_RESEAU, VIEW_CAMPAGNES } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0006-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconSpeakerphone',
  position: 5,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_CAMPAGNES,
});
