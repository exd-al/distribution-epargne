import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  CONTRAT_PRODUIT,
  PRODUIT_CONTRATS,
} from 'src/constants/field-ids';
import {
  CONTRAT_OBJECT_ID,
  PRODUIT_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: PRODUIT_CONTRATS,
  objectUniversalIdentifier:
    PRODUIT_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'contrats',
  label: 'Contrats',
  icon: 'IconFileDescription',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    CONTRAT_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CONTRAT_PRODUIT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
