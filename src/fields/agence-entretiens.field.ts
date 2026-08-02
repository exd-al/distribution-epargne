import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  AGENCE_ENTRETIENS,
  ENTRETIEN_AGENCE,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
  ENTRETIEN_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: AGENCE_ENTRETIENS,
  objectUniversalIdentifier:
    AGENCE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'entretiens',
  label: 'Entretiens',
  icon: 'IconMessages',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    ENTRETIEN_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: ENTRETIEN_AGENCE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
