import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineViewField,
} from 'twenty-sdk/define';

import { COMPANY_STATUT_ACTIVITE } from 'src/constants/field-ids';

const COMPANY_RECORD_PAGE_FIELDS =
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.views.companyRecordPageFields;

export default defineViewField({
  universalIdentifier: 'ca1acf05-0004-4000-8000-000000000000',
  viewUniversalIdentifier: COMPANY_RECORD_PAGE_FIELDS.universalIdentifier,
  fieldMetadataUniversalIdentifier: COMPANY_STATUT_ACTIVITE,
  viewFieldGroupUniversalIdentifier:
    COMPANY_RECORD_PAGE_FIELDS.viewFieldGroups.business.universalIdentifier,
  position: 23,
  isVisible: true,
});
