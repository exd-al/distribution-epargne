import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  HABILITATION_PARTENAIRE_USER,
  MEMBER_HABILITATIONS_PARTENAIRE,
} from 'src/constants/field-ids';
import { HABILITATION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_HABILITATIONS_PARTENAIRE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'habilitationsPartenaire',
  label: 'Habilitations du partenaire',
  icon: 'IconShieldCheck',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: HABILITATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: HABILITATION_PARTENAIRE_USER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
