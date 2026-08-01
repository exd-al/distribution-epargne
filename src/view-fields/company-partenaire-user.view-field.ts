import {
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineViewField,
} from 'twenty-sdk/define';

import { COMPANY_PARTENAIRE_USER } from 'src/constants/field-ids';

const COMPANY_RECORD_PAGE_FIELDS =
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.views.companyRecordPageFields;

export default defineViewField({
  universalIdentifier: 'ca1acf05-0009-4000-8000-000000000000',
  viewUniversalIdentifier: COMPANY_RECORD_PAGE_FIELDS.universalIdentifier,
  fieldMetadataUniversalIdentifier: COMPANY_PARTENAIRE_USER,
  viewFieldGroupUniversalIdentifier:
    COMPANY_RECORD_PAGE_FIELDS.viewFieldGroups.contact.universalIdentifier,
  position: 28,
  isVisible: true,
});
