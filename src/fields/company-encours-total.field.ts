import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { COMPANY_ENCOURS_TOTAL } from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: COMPANY_ENCOURS_TOTAL,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'encoursTotal',
  label: 'Encours total',
  icon: 'IconPigMoney',
  isNullable: true,
});
