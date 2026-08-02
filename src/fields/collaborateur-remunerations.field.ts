import { FieldType, RelationType, defineField } from 'twenty-sdk/define';

import { COLLABORATEUR_REMUNERATIONS, REMUNERATION_COLLABORATEUR } from 'src/constants/field-ids';
import { COLLABORATEUR_OBJECT_ID, REMUNERATION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COLLABORATEUR_REMUNERATIONS,
  objectUniversalIdentifier: COLLABORATEUR_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'remunerationsVariables',
  label: 'Rémunérations variables',
  icon: 'IconCash',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: REMUNERATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: REMUNERATION_COLLABORATEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
