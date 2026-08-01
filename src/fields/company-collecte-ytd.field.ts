import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { COMPANY_COLLECTE_YTD } from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: COMPANY_COLLECTE_YTD,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.CURRENCY,
  name: 'collecteNetteYtd',
  label: 'Collecte nette YTD',
  icon: 'IconTrendingUp',
  isNullable: true,
});
