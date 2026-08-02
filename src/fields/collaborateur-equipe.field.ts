import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  COLLABORATEUR_EQUIPE,
  COLLABORATEUR_MANAGER,
} from 'src/constants/field-ids';
import {
  COLLABORATEUR_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COLLABORATEUR_EQUIPE,
  objectUniversalIdentifier:
    COLLABORATEUR_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'equipe',
  label: 'Équipe',
  icon: 'IconUsers',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    COLLABORATEUR_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: COLLABORATEUR_MANAGER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
