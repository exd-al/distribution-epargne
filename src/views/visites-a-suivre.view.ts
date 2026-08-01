import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  VISITE_CABINET,
  VISITE_CANAL,
  VISITE_DATE,
  VISITE_DATE_PROCHAINE_ACTION,
  VISITE_INSPECTEUR,
  VISITE_OBJET,
  VISITE_PROCHAINE_ACTION,
} from 'src/constants/field-ids';
import { VISITE_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_VISITES_A_SUIVRE } from 'src/constants/view-ids';

// Les visites dont l'action de suivi est encore ouverte, la plus urgente en tête.
export default defineView({
  universalIdentifier: VIEW_VISITES_A_SUIVRE,
  name: 'Actions de suivi',
  icon: 'IconCalendarEvent',
  objectUniversalIdentifier: VISITE_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0008-4000-9000-000000000001',
      fieldMetadataUniversalIdentifier: VISITE_DATE_PROCHAINE_ACTION,
      operand: ViewFilterOperand.IS_NOT_EMPTY,
      value: '',
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0008-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: VISITE_DATE_PROCHAINE_ACTION,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_VISITES_A_SUIVRE, [
    { fieldMetadataUniversalIdentifier: VISITE_OBJET, size: 240 },
    { fieldMetadataUniversalIdentifier: VISITE_CABINET, size: 200 },
    { fieldMetadataUniversalIdentifier: VISITE_DATE },
    { fieldMetadataUniversalIdentifier: VISITE_CANAL, size: 140 },
    { fieldMetadataUniversalIdentifier: VISITE_PROCHAINE_ACTION, size: 260 },
    { fieldMetadataUniversalIdentifier: VISITE_DATE_PROCHAINE_ACTION },
    { fieldMetadataUniversalIdentifier: VISITE_INSPECTEUR, size: 170 },
  ]),
});
