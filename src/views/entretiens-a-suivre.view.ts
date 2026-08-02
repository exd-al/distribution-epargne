import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  ENTRETIEN_AGENCE,
  ENTRETIEN_CANAL,
  ENTRETIEN_CLIENT,
  ENTRETIEN_COLLABORATEUR,
  ENTRETIEN_DATE,
  ENTRETIEN_DATE_PROCHAINE_ACTION,
  ENTRETIEN_OBJET,
  ENTRETIEN_PROCHAINE_ACTION,
} from 'src/constants/field-ids';
import { ENTRETIEN_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_ENTRETIENS_A_SUIVRE } from 'src/constants/view-ids';

// Pendant salarié des actions de suivi de l'inspecteur: les entretiens dont l'action
// reste ouverte, la plus urgente en tête.
export default defineView({
  universalIdentifier: VIEW_ENTRETIENS_A_SUIVRE,
  name: 'Entretiens à suivre',
  icon: 'IconCalendarEvent',
  objectUniversalIdentifier: ENTRETIEN_OBJECT_ID,
  type: ViewType.TABLE,
  position: 1,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0016-4000-9000-000000000001',
      fieldMetadataUniversalIdentifier: ENTRETIEN_DATE_PROCHAINE_ACTION,
      operand: ViewFilterOperand.IS_NOT_EMPTY,
      value: '',
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0016-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: ENTRETIEN_DATE_PROCHAINE_ACTION,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_ENTRETIENS_A_SUIVRE, [
    { fieldMetadataUniversalIdentifier: ENTRETIEN_OBJET, size: 240 },
    { fieldMetadataUniversalIdentifier: ENTRETIEN_CLIENT, size: 200 },
    { fieldMetadataUniversalIdentifier: ENTRETIEN_DATE },
    { fieldMetadataUniversalIdentifier: ENTRETIEN_CANAL, size: 140 },
    { fieldMetadataUniversalIdentifier: ENTRETIEN_PROCHAINE_ACTION, size: 260 },
    { fieldMetadataUniversalIdentifier: ENTRETIEN_DATE_PROCHAINE_ACTION },
    { fieldMetadataUniversalIdentifier: ENTRETIEN_COLLABORATEUR, size: 200 },
    { fieldMetadataUniversalIdentifier: ENTRETIEN_AGENCE, size: 180 },
  ]),
});
