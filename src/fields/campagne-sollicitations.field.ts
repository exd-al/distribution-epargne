import { FieldType, RelationType, defineField } from 'twenty-sdk/define';

import {
  CAMPAGNE_SOLLICITATIONS,
  SOLLICITATION_CAMPAGNE,
} from 'src/constants/field-ids';
import {
  CAMPAGNE_OBJECT_ID,
  SOLLICITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: CAMPAGNE_SOLLICITATIONS,
  objectUniversalIdentifier: CAMPAGNE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'sollicitations',
  label: 'Sollicitations',
  icon: 'IconMessageQuestion',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: SOLLICITATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: SOLLICITATION_CAMPAGNE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
