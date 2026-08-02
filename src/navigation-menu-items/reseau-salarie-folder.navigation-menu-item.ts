import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_RESEAU_SALARIE } from 'src/constants/view-ids';

export default defineNavigationMenuItem({
  universalIdentifier: NAV_FOLDER_RESEAU_SALARIE,
  type: NavigationMenuItemType.FOLDER,
  name: 'Réseau salarié',
  icon: 'IconUsersGroup',
  color: 'green',
  position: -3,
});
