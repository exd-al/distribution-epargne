import { FieldType, RelationType, defineField } from 'twenty-sdk/define';

import { COLLABORATEUR_OBJECTIFS, OBJECTIF_COLLABORATEUR } from 'src/constants/field-ids';
import { COLLABORATEUR_OBJECT_ID, OBJECTIF_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COLLABORATEUR_OBJECTIFS,
  objectUniversalIdentifier: COLLABORATEUR_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'objectifs',
  label: 'Objectifs',
  icon: 'IconTargetArrow',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJECTIF_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: OBJECTIF_COLLABORATEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
