import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import {
  buildFiltreCabinet,
  buildViewFields,
} from 'src/constants/build-view-fields';
import {
  COMPANY_COLLECTE_YTD,
  COMPANY_ENCOURS_TOTAL,
  COMPANY_INSPECTEUR,
  COMPANY_NUMERO_ORIAS,
  COMPANY_REGION,
  COMPANY_SEGMENT,
} from 'src/constants/field-ids';
import { VIEW_TOP_COLLECTE } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_TOP_COLLECTE,
  name: 'Top collecte',
  icon: 'IconTrophy',
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: ViewType.TABLE,
  position: 3,
  filters: [buildFiltreCabinet(VIEW_TOP_COLLECTE, COMPANY_NUMERO_ORIAS)],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0004-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: COMPANY_COLLECTE_YTD,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_TOP_COLLECTE, [
    {
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.fields.name
          .universalIdentifier,
      size: 220,
    },
    { fieldMetadataUniversalIdentifier: COMPANY_COLLECTE_YTD, size: 150 },
    { fieldMetadataUniversalIdentifier: COMPANY_ENCOURS_TOTAL, size: 150 },
    { fieldMetadataUniversalIdentifier: COMPANY_SEGMENT },
    { fieldMetadataUniversalIdentifier: COMPANY_REGION, size: 170 },
    { fieldMetadataUniversalIdentifier: COMPANY_INSPECTEUR, size: 170 },
  ]),
});
