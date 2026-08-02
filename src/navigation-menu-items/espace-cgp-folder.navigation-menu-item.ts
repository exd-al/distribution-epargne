import {
  NavigationMenuItemType,
  defineNavigationMenuItem,
} from 'twenty-sdk/define';

import { NAV_FOLDER_ESPACE_CGP } from 'src/constants/view-ids';

// Le dossier n'est pas un portail: la barre latérale reste celle du siège et un partenaire
// y voit les mêmes dossiers, vides de ce qu'il n'a pas le droit de lire. C'est la limite du
// modèle mono-frontend, à dire au client plutôt qu'à masquer.
export default defineNavigationMenuItem({
  universalIdentifier: NAV_FOLDER_ESPACE_CGP,
  type: NavigationMenuItemType.FOLDER,
  name: 'Espace CGP',
  icon: 'IconBriefcase',
  color: 'purple',
  position: -4,
});
