import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  AGENCE_RESPONSABLE,
  MEMBER_AGENCES_ANIMEES,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_AGENCES_ANIMEES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
      .universalIdentifier,
  type: FieldType.RELATION,
  name: 'agencesAnimees',
  label: 'Agences animées',
  icon: 'IconBuildingStore',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    AGENCE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: AGENCE_RESPONSABLE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
