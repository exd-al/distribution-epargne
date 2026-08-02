import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  CLIENT_ENTRETIENS,
  ENTRETIEN_CLIENT,
} from 'src/constants/field-ids';
import {
  CLIENT_FINAL_OBJECT_ID,
  ENTRETIEN_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: CLIENT_ENTRETIENS,
  objectUniversalIdentifier:
    CLIENT_FINAL_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'entretiens',
  label: 'Entretiens',
  icon: 'IconMessages',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    ENTRETIEN_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: ENTRETIEN_CLIENT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
