import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import { COMPANY_REGION } from 'src/constants/field-ids';
import { REGIONS } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_REGION,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.SELECT,
  name: 'regionCommerciale',
  label: 'Région commerciale',
  icon: 'IconMap',
  isNullable: true,
  options: buildOptions(COMPANY_REGION, [...REGIONS]),
});
