import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  CLIENT_CONTRATS,
  CONTRAT_CLIENT,
} from 'src/constants/field-ids';
import {
  CLIENT_FINAL_OBJECT_ID,
  CONTRAT_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: CLIENT_CONTRATS,
  objectUniversalIdentifier:
    CLIENT_FINAL_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'contrats',
  label: 'Contrats',
  icon: 'IconFileDescription',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    CONTRAT_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CONTRAT_CLIENT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
