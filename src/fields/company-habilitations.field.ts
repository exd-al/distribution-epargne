import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_HABILITATIONS,
  HABILITATION_CABINET,
} from 'src/constants/field-ids';
import {
  HABILITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_HABILITATIONS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'habilitations',
  label: 'Habilitations',
  icon: 'IconShieldCheck',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    HABILITATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: HABILITATION_CABINET,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
