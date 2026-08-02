import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { OPPORTUNITE_CODE_AGENCE } from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: OPPORTUNITE_CODE_AGENCE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.TEXT,
  name: 'codeAgence',
  label: 'Code agence',
  icon: 'IconHash',
  isNullable: true,
});
