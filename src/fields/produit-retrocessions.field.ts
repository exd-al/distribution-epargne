import { FieldType, RelationType, defineField } from 'twenty-sdk/define';

import {
  PRODUIT_RETROCESSIONS,
  RETROCESSION_PRODUIT,
} from 'src/constants/field-ids';
import {
  PRODUIT_OBJECT_ID,
  RETROCESSION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: PRODUIT_RETROCESSIONS,
  objectUniversalIdentifier: PRODUIT_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'retrocessions',
  label: 'Rétrocessions',
  icon: 'IconCoins',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: RETROCESSION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: RETROCESSION_PRODUIT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
