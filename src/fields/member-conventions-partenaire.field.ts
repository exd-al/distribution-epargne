import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  CONVENTION_PARTENAIRE_USER,
  MEMBER_CONVENTIONS_PARTENAIRE,
} from 'src/constants/field-ids';
import { CONVENTION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_CONVENTIONS_PARTENAIRE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'conventionsPartenaire',
  label: 'Conventions du partenaire',
  icon: 'IconFileCertificate',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: CONVENTION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CONVENTION_PARTENAIRE_USER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
