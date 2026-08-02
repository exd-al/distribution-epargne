import { FieldType, RelationType, defineField } from 'twenty-sdk/define';

import { AGENCE_OBJECTIFS, OBJECTIF_AGENCE } from 'src/constants/field-ids';
import { AGENCE_OBJECT_ID, OBJECTIF_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: AGENCE_OBJECTIFS,
  objectUniversalIdentifier: AGENCE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'objectifs',
  label: 'Objectifs',
  icon: 'IconTargetArrow',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: OBJECTIF_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: OBJECTIF_AGENCE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
