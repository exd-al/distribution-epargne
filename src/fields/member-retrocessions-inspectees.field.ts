import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  MEMBER_RETROCESSIONS_INSPECTEES,
  RETROCESSION_INSPECTEUR,
} from 'src/constants/field-ids';
import { RETROCESSION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_RETROCESSIONS_INSPECTEES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'retrocessionsInspectees',
  label: 'Rétrocessions animées',
  icon: 'IconCoins',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: RETROCESSION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: RETROCESSION_INSPECTEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
