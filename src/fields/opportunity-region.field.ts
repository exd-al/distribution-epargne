import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import { OPPORTUNITE_REGION } from 'src/constants/field-ids';
import { REGIONS } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITE_REGION,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'regionCommerciale',
  label: 'Région commerciale',
  icon: 'IconMap',
  isNullable: true,
  options: buildOptions(OPPORTUNITE_REGION, [...REGIONS]),
});
