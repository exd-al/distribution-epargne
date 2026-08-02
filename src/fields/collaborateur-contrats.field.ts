import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  COLLABORATEUR_CONTRATS,
  CONTRAT_CONSEILLER_SALARIE,
} from 'src/constants/field-ids';
import {
  COLLABORATEUR_OBJECT_ID,
  CONTRAT_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COLLABORATEUR_CONTRATS,
  objectUniversalIdentifier:
    COLLABORATEUR_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'contrats',
  label: 'Contrats',
  icon: 'IconFileDescription',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    CONTRAT_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CONTRAT_CONSEILLER_SALARIE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
