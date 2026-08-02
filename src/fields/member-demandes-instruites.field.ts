import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  DEMANDE_INSPECTEUR,
  MEMBER_DEMANDES_INSTRUITES,
} from 'src/constants/field-ids';
import { DEMANDE_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_DEMANDES_INSTRUITES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'demandesInstruites',
  label: 'Demandes instruites',
  icon: 'IconFileSearch',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: DEMANDE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: DEMANDE_INSPECTEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
