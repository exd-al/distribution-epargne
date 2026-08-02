import { defineFrontComponent } from 'twenty-sdk/define';

import { FC_FORMULAIRE_DEMANDE } from 'src/constants/view-ids';

import { FormulaireDemande } from './formulaires/nouvelle-demande';

export default defineFrontComponent({
  universalIdentifier: FC_FORMULAIRE_DEMANDE,
  name: 'nouvelle-demande',
  description:
    "Formulaire de dépôt d'une demande par un cabinet, rattaché à son cabinet depuis la session.",
  component: FormulaireDemande,
});
