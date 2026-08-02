import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  MEMBER_SOLLICITATIONS_ASSIGNEES,
  SOLLICITATION_INSPECTEUR,
} from 'src/constants/field-ids';
import { SOLLICITATION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_SOLLICITATIONS_ASSIGNEES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'sollicitationsAssignees',
  label: 'Sollicitations assignées',
  icon: 'IconInbox',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: SOLLICITATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: SOLLICITATION_INSPECTEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
