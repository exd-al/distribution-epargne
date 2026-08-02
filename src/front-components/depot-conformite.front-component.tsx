import { defineFrontComponent } from 'twenty-sdk/define';

import { FC_DEPOT_CONFORMITE } from 'src/constants/view-ids';

import { DepotConformite } from './formulaires/depot-conformite';

export default defineFrontComponent({
  universalIdentifier: FC_DEPOT_CONFORMITE,
  name: 'depot-conformite',
  description:
    "Dépôt d'une pièce de conformité par le cabinet, mise en attente de validation.",
  component: DepotConformite,
});
