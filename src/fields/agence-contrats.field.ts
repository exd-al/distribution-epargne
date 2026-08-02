import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  AGENCE_CONTRATS,
  CONTRAT_AGENCE,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
  CONTRAT_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: AGENCE_CONTRATS,
  objectUniversalIdentifier:
    AGENCE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'contrats',
  label: 'Contrats',
  icon: 'IconFileDescription',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    CONTRAT_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CONTRAT_AGENCE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
