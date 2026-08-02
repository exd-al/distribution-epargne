import { defineCommandMenuItem } from 'twenty-sdk/define';

import {
  CMD_NOUVELLE_DEMANDE,
  FC_FORMULAIRE_DEMANDE,
} from 'src/constants/view-ids';

// Disponible partout: un CGP ouvre une demande sans avoir à sélectionner quoi que ce soit,
// son rattachement venant de la session et non de l'enregistrement courant.
export default defineCommandMenuItem({
  universalIdentifier: CMD_NOUVELLE_DEMANDE,
  label: 'Nouvelle demande',
  shortLabel: 'Demande',
  isPinned: false,
  availabilityType: 'GLOBAL',
  frontComponentUniversalIdentifier: FC_FORMULAIRE_DEMANDE,
});
