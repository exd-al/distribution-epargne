import { defineFrontComponent } from 'twenty-sdk/define';

import { FC_FORMULAIRE_SOLLICITATION } from 'src/constants/view-ids';

import { FormulaireSollicitation } from './formulaires/nouvelle-sollicitation';

export default defineFrontComponent({
  universalIdentifier: FC_FORMULAIRE_SOLLICITATION,
  name: 'nouvelle-sollicitation',
  description:
    "Formulaire d'ouverture d'une sollicitation par un cabinet, rattaché depuis la session.",
  component: FormulaireSollicitation,
});
