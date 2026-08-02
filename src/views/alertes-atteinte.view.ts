import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  OBJECTIF_AGENCE,
  OBJECTIF_COLLABORATEUR,
  OBJECTIF_ECART,
  OBJECTIF_LIBELLE,
  OBJECTIF_NIVEAU,
  OBJECTIF_STATUT,
  OBJECTIF_TAUX_ATTEINTE,
} from 'src/constants/field-ids';
import { OBJECTIF_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_ALERTES_ATTEINTE } from 'src/constants/view-ids';

// La liste d'action du manager: qui décroche, et de combien. Triée par taux croissant,
// le plus en difficulté en tête.
export default defineView({
  universalIdentifier: VIEW_ALERTES_ATTEINTE,
  name: 'Objectifs en retard',
  icon: 'IconAlertTriangle',
  objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
  type: ViewType.TABLE,
  position: 2,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0022-4000-b000-000000000001',
      fieldMetadataUniversalIdentifier: OBJECTIF_STATUT,
      operand: ViewFilterOperand.IS,
      value: ['EN_RETARD'],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0022-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: OBJECTIF_TAUX_ATTEINTE,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_ALERTES_ATTEINTE, [
    { fieldMetadataUniversalIdentifier: OBJECTIF_LIBELLE, size: 240 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_NIVEAU, size: 130 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_COLLABORATEUR, size: 200 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_AGENCE, size: 180 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_TAUX_ATTEINTE, size: 120 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_ECART, size: 140 },
  ]),
});
