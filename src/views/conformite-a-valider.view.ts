import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  HABILITATION_CABINET,
  HABILITATION_DATE_DEPOT,
  HABILITATION_DATE_EXPIRATION,
  HABILITATION_DEPOSE_PAR,
  HABILITATION_FICHIER,
  HABILITATION_LIBELLE,
  HABILITATION_STATUT_VALIDATION,
  HABILITATION_TYPE,
} from 'src/constants/field-ids';
import { HABILITATION_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_CONFORMITE_A_VALIDER } from 'src/constants/view-ids';

// La file d'attente du service conformité: les pièces déposées par les cabinets et pas
// encore statuées, la plus ancienne d'abord.
export default defineView({
  universalIdentifier: VIEW_CONFORMITE_A_VALIDER,
  name: 'Pièces à valider',
  icon: 'IconFileCheck',
  objectUniversalIdentifier: HABILITATION_OBJECT_ID,
  type: ViewType.TABLE,
  position: 1,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0025-4000-b000-000000000001',
      fieldMetadataUniversalIdentifier: HABILITATION_STATUT_VALIDATION,
      operand: ViewFilterOperand.IS,
      value: ['A_VALIDER'],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0025-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: HABILITATION_DATE_DEPOT,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_CONFORMITE_A_VALIDER, [
    { fieldMetadataUniversalIdentifier: HABILITATION_LIBELLE, size: 220 },
    { fieldMetadataUniversalIdentifier: HABILITATION_TYPE, size: 150 },
    { fieldMetadataUniversalIdentifier: HABILITATION_CABINET, size: 200 },
    { fieldMetadataUniversalIdentifier: HABILITATION_FICHIER, size: 180 },
    { fieldMetadataUniversalIdentifier: HABILITATION_DATE_DEPOT },
    { fieldMetadataUniversalIdentifier: HABILITATION_DATE_EXPIRATION },
    { fieldMetadataUniversalIdentifier: HABILITATION_DEPOSE_PAR, size: 170 },
  ]),
});
