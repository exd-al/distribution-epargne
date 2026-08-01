import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_RESEAU, VIEW_PIPELINE_AGREMENT } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0002-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconLayoutKanban',
  position: 1,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_PIPELINE_AGREMENT,
});
