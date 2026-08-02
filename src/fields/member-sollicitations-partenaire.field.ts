import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  MEMBER_SOLLICITATIONS_PARTENAIRE,
  SOLLICITATION_PARTENAIRE_USER,
} from 'src/constants/field-ids';
import { SOLLICITATION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_SOLLICITATIONS_PARTENAIRE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'sollicitationsPartenaire',
  label: 'Sollicitations du partenaire',
  icon: 'IconMessageQuestion',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: SOLLICITATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier:
    SOLLICITATION_PARTENAIRE_USER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
