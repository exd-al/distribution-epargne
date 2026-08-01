import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { COMPANY_DATE_DERNIER_CONTACT } from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: COMPANY_DATE_DERNIER_CONTACT,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.DATE,
  name: 'dateDernierContact',
  label: 'Dernier contact',
  icon: 'IconCalendarUser',
  isNullable: true,
});
