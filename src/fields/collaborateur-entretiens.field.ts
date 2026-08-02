import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  COLLABORATEUR_ENTRETIENS,
  ENTRETIEN_COLLABORATEUR,
} from 'src/constants/field-ids';
import {
  COLLABORATEUR_OBJECT_ID,
  ENTRETIEN_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COLLABORATEUR_ENTRETIENS,
  objectUniversalIdentifier:
    COLLABORATEUR_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'entretiens',
  label: 'Entretiens',
  icon: 'IconMessages',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    ENTRETIEN_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: ENTRETIEN_COLLABORATEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
