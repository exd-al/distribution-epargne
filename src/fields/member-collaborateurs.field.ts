import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COLLABORATEUR_UTILISATEUR,
  MEMBER_COLLABORATEURS,
} from 'src/constants/field-ids';
import {
  COLLABORATEUR_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_COLLABORATEURS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
      .universalIdentifier,
  type: FieldType.RELATION,
  name: 'collaborateurs',
  label: 'Collaborateurs',
  icon: 'IconUserCog',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    COLLABORATEUR_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: COLLABORATEUR_UTILISATEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
