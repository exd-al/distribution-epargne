import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  COLLABORATEUR_ENCOURS_MENSUELS,
  ENCOURS_COLLABORATEUR,
} from 'src/constants/field-ids';
import {
  COLLABORATEUR_OBJECT_ID,
  ENCOURS_MENSUEL_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COLLABORATEUR_ENCOURS_MENSUELS,
  objectUniversalIdentifier:
    COLLABORATEUR_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'encoursMensuels',
  label: 'Encours mensuels',
  icon: 'IconChartLine',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    ENCOURS_MENSUEL_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: ENCOURS_COLLABORATEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
