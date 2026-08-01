import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_RESEAU } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: NAV_FOLDER_RESEAU,
  type: NavigationMenuItemType.FOLDER,
  name: 'Réseau',
  icon: 'IconBuildingBank',
  color: 'blue',
  position: -2,
});
