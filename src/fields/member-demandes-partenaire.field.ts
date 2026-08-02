import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  DEMANDE_PARTENAIRE_USER,
  MEMBER_DEMANDES_PARTENAIRE,
} from 'src/constants/field-ids';
import { DEMANDE_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_DEMANDES_PARTENAIRE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'demandesPartenaire',
  label: 'Demandes du partenaire',
  icon: 'IconFileImport',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: DEMANDE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: DEMANDE_PARTENAIRE_USER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
