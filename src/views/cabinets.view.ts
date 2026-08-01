import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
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
  COMPANY_STATUT_ACTIVITE,
} from 'src/constants/field-ids';
import { VIEW_CABINETS } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_CABINETS,
  name: 'Cabinets partenaires',
  icon: 'IconBuildingBank',
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: ViewType.TABLE,
  position: 0,
  filters: [buildFiltreCabinet(VIEW_CABINETS, COMPANY_NUMERO_ORIAS)],
  fields: buildViewFields(VIEW_CABINETS, [
    {
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.fields.name
          .universalIdentifier,
      size: 220,
    },
    { fieldMetadataUniversalIdentifier: COMPANY_NUMERO_ORIAS, size: 130 },
    { fieldMetadataUniversalIdentifier: COMPANY_SEGMENT, size: 110 },
    { fieldMetadataUniversalIdentifier: COMPANY_REGION, size: 170 },
    { fieldMetadataUniversalIdentifier: COMPANY_STATUT_ACTIVITE, size: 140 },
    { fieldMetadataUniversalIdentifier: COMPANY_ENCOURS_TOTAL, size: 150 },
    { fieldMetadataUniversalIdentifier: COMPANY_COLLECTE_YTD, size: 150 },
    { fieldMetadataUniversalIdentifier: COMPANY_INSPECTEUR, size: 170 },
  ]),
});
