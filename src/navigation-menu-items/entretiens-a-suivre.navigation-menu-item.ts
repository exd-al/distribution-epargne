import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU_SALARIE,
  VIEW_ENTRETIENS_A_SUIVRE,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0016-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconCalendarEvent',
  position: 4,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU_SALARIE,
  viewUniversalIdentifier: VIEW_ENTRETIENS_A_SUIVRE,
});
