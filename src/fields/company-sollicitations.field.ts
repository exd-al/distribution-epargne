import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_SOLLICITATIONS,
  SOLLICITATION_CABINET,
} from 'src/constants/field-ids';
import { SOLLICITATION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_SOLLICITATIONS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'sollicitations',
  label: 'Sollicitations',
  icon: 'IconMessageQuestion',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: SOLLICITATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: SOLLICITATION_CABINET,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
