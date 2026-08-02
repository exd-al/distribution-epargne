import { FieldType, RelationType, defineField } from 'twenty-sdk/define';

import {
  DEMANDE_HABILITATION_ISSUE,
  HABILITATION_DEMANDE,
} from 'src/constants/field-ids';
import {
  DEMANDE_OBJECT_ID,
  HABILITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: HABILITATION_DEMANDE,
  objectUniversalIdentifier: HABILITATION_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'demandes',
  label: "Demandes à l'origine",
  icon: 'IconFileImport',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: DEMANDE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: DEMANDE_HABILITATION_ISSUE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
