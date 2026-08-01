import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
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
  COMPANY_DATE_DERNIER_CONTACT,
  COMPANY_ENCOURS_TOTAL,
  COMPANY_INSPECTEUR,
  COMPANY_NUMERO_ORIAS,
  COMPANY_REGION,
  COMPANY_SEGMENT,
  COMPANY_STATUT_ACTIVITE,
} from 'src/constants/field-ids';
import { VIEW_CABINETS_DORMANTS } from 'src/constants/view-ids';

// Les cabinets qui ne produisent plus, triés par ancienneté du dernier contact.
// C'est la liste de rappel de l'inspecteur.
export default defineView({
  universalIdentifier: VIEW_CABINETS_DORMANTS,
  name: 'Cabinets à relancer',
  icon: 'IconAlertTriangle',
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: ViewType.TABLE,
  position: 2,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0003-4000-9000-000000000001',
      fieldMetadataUniversalIdentifier: COMPANY_STATUT_ACTIVITE,
      operand: ViewFilterOperand.IS,
      value: ['DORMANT', 'DECOLLECTE'],
    },
    buildFiltreCabinet(VIEW_CABINETS_DORMANTS, COMPANY_NUMERO_ORIAS),
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0003-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: COMPANY_DATE_DERNIER_CONTACT,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_CABINETS_DORMANTS, [
    {
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.fields.name
          .universalIdentifier,
      size: 220,
    },
    { fieldMetadataUniversalIdentifier: COMPANY_STATUT_ACTIVITE, size: 140 },
    { fieldMetadataUniversalIdentifier: COMPANY_DATE_DERNIER_CONTACT },
    { fieldMetadataUniversalIdentifier: COMPANY_ENCOURS_TOTAL, size: 150 },
    { fieldMetadataUniversalIdentifier: COMPANY_COLLECTE_YTD, size: 150 },
    { fieldMetadataUniversalIdentifier: COMPANY_SEGMENT },
    { fieldMetadataUniversalIdentifier: COMPANY_REGION, size: 170 },
    { fieldMetadataUniversalIdentifier: COMPANY_INSPECTEUR, size: 170 },
  ]),
});
