import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  AGENCE_COLLABORATEURS,
  COLLABORATEUR_AGENCE,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
  COLLABORATEUR_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: AGENCE_COLLABORATEURS,
  objectUniversalIdentifier:
    AGENCE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'collaborateurs',
  label: 'Collaborateurs',
  icon: 'IconUserCog',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    COLLABORATEUR_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: COLLABORATEUR_AGENCE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
