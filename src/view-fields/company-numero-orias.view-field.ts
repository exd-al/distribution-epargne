import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineViewField,
} from 'twenty-sdk/define';

import { COMPANY_NUMERO_ORIAS } from 'src/constants/field-ids';

const COMPANY_RECORD_PAGE_FIELDS =
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.views.companyRecordPageFields;

export default defineViewField({
  universalIdentifier: 'ca1acf05-0001-4000-8000-000000000000',
  viewUniversalIdentifier: COMPANY_RECORD_PAGE_FIELDS.universalIdentifier,
  fieldMetadataUniversalIdentifier: COMPANY_NUMERO_ORIAS,
  viewFieldGroupUniversalIdentifier:
    COMPANY_RECORD_PAGE_FIELDS.viewFieldGroups.general.universalIdentifier,
  position: 20,
  isVisible: true,
});
