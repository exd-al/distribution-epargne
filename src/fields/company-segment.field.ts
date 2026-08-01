import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import { COMPANY_SEGMENT } from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: COMPANY_SEGMENT,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.SELECT,
  name: 'segment',
  label: 'Segment',
  icon: 'IconAward',
  isNullable: true,
  options: buildOptions(COMPANY_SEGMENT, [
    { value: 'OR', label: 'Or', color: 'yellow' },
    { value: 'ARGENT', label: 'Argent', color: 'gray' },
    { value: 'BRONZE', label: 'Bronze', color: 'orange' },
    { value: 'PROSPECT', label: 'Prospect', color: 'blue' },
  ]),
});
