import { FieldType, RelationType, defineField } from 'twenty-sdk/define';

import { AGENCE_REMUNERATIONS, REMUNERATION_AGENCE } from 'src/constants/field-ids';
import { AGENCE_OBJECT_ID, REMUNERATION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: AGENCE_REMUNERATIONS,
  objectUniversalIdentifier: AGENCE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'remunerationsVariables',
  label: 'Rémunérations variables',
  icon: 'IconCash',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: REMUNERATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: REMUNERATION_AGENCE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
