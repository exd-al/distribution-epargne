import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  CAMPAGNE_PARTICIPATIONS,
  PARTICIPATION_CAMPAGNE,
} from 'src/constants/field-ids';
import {
  CAMPAGNE_OBJECT_ID,
  PARTICIPATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: CAMPAGNE_PARTICIPATIONS,
  objectUniversalIdentifier:
    CAMPAGNE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'participations',
  label: 'Participations',
  icon: 'IconUserCheck',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    PARTICIPATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: PARTICIPATION_CAMPAGNE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
