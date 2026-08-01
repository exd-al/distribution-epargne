import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineViewField,
} from 'twenty-sdk/define';

import { COMPANY_ENCOURS_TOTAL } from 'src/constants/field-ids';

const COMPANY_RECORD_PAGE_FIELDS =
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.views.companyRecordPageFields;

export default defineViewField({
  universalIdentifier: 'ca1acf05-0005-4000-8000-000000000000',
  viewUniversalIdentifier: COMPANY_RECORD_PAGE_FIELDS.universalIdentifier,
  fieldMetadataUniversalIdentifier: COMPANY_ENCOURS_TOTAL,
  viewFieldGroupUniversalIdentifier:
    COMPANY_RECORD_PAGE_FIELDS.viewFieldGroups.business.universalIdentifier,
  position: 24,
  isVisible: true,
});
