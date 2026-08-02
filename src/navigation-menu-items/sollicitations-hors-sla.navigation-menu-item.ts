import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU,
  VIEW_SOLLICITATIONS_HORS_SLA,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0027-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconAlarm',
  position: 12,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU,
  viewUniversalIdentifier: VIEW_SOLLICITATIONS_HORS_SLA,
});
