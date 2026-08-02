import { FieldType, RelationType, defineField } from 'twenty-sdk/define';

import {
  CONVENTION_DEMANDE,
  DEMANDE_CONVENTION_ISSUE,
} from 'src/constants/field-ids';
import {
  CONVENTION_OBJECT_ID,
  DEMANDE_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: CONVENTION_DEMANDE,
  objectUniversalIdentifier: CONVENTION_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'demandes',
  label: "Demandes à l'origine",
  icon: 'IconFileImport',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: DEMANDE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: DEMANDE_CONVENTION_ISSUE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
