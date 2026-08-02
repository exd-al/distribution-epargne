import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_RETROCESSIONS,
  RETROCESSION_CABINET,
} from 'src/constants/field-ids';
import { RETROCESSION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_RETROCESSIONS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'retrocessions',
  label: 'Rétrocessions',
  icon: 'IconCoins',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: RETROCESSION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: RETROCESSION_CABINET,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
