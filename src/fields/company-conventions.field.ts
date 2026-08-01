import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_CONVENTIONS,
  CONVENTION_CABINET,
} from 'src/constants/field-ids';
import {
  CONVENTION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_CONVENTIONS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'conventions',
  label: 'Conventions',
  icon: 'IconFileCertificate',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    CONVENTION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CONVENTION_CABINET,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
