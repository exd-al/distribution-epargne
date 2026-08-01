import {
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  CONVENTION_CABINET,
  CONVENTION_DATE_ECHEANCE,
  CONVENTION_DATE_SIGNATURE,
  CONVENTION_GAMMES,
  CONVENTION_REFERENCE,
  CONVENTION_STATUT,
  CONVENTION_TAUX_RETROCESSION,
} from 'src/constants/field-ids';
import { CONVENTION_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_CONVENTIONS } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_CONVENTIONS,
  name: 'Conventions',
  icon: 'IconFileCertificate',
  objectUniversalIdentifier: CONVENTION_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0011-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: CONVENTION_DATE_ECHEANCE,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_CONVENTIONS, [
    { fieldMetadataUniversalIdentifier: CONVENTION_REFERENCE, size: 180 },
    { fieldMetadataUniversalIdentifier: CONVENTION_CABINET, size: 220 },
    { fieldMetadataUniversalIdentifier: CONVENTION_STATUT, size: 150 },
    { fieldMetadataUniversalIdentifier: CONVENTION_DATE_SIGNATURE },
    { fieldMetadataUniversalIdentifier: CONVENTION_DATE_ECHEANCE },
    { fieldMetadataUniversalIdentifier: CONVENTION_TAUX_RETROCESSION, size: 150 },
    { fieldMetadataUniversalIdentifier: CONVENTION_GAMMES, size: 240 },
  ]),
});
