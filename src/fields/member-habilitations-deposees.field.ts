import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  HABILITATION_DEPOSE_PAR,
  MEMBER_HABILITATIONS_DEPOSEES,
} from 'src/constants/field-ids';
import { HABILITATION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_HABILITATIONS_DEPOSEES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'habilitationsDeposees',
  label: 'Pièces déposées',
  icon: 'IconFileUpload',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: HABILITATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: HABILITATION_DEPOSE_PAR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
