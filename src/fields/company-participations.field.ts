import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_PARTICIPATIONS,
  PARTICIPATION_CABINET,
} from 'src/constants/field-ids';
import {
  PARTICIPATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_PARTICIPATIONS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'participations',
  label: 'Participations',
  icon: 'IconUserCheck',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    PARTICIPATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: PARTICIPATION_CABINET,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
