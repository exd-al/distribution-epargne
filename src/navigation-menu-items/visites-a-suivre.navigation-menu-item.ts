import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_RESEAU, VIEW_VISITES_A_SUIVRE } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0005-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconCalendarEvent',
  position: 4,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_VISITES_A_SUIVRE,
});
