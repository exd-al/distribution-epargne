import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import {
  NAV_FOLDER_RESEAU_SALARIE,
  VIEW_PIPELINE_SOUSCRIPTION,
} from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: 'ca1acf02-0015-4000-8000-000000000000',
  type: NavigationMenuItemType.VIEW,
  icon: 'IconLayoutKanban',
  position: 3,
  folderUniversalIdentifier: NAV_FOLDER_RESEAU_SALARIE,
  viewUniversalIdentifier: VIEW_PIPELINE_SOUSCRIPTION,
});
