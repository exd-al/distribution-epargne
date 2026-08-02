import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  AGENCE_ENCOURS_MENSUELS,
  ENCOURS_AGENCE,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
  ENCOURS_MENSUEL_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: AGENCE_ENCOURS_MENSUELS,
  objectUniversalIdentifier:
    AGENCE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'encoursMensuels',
  label: 'Encours mensuels',
  icon: 'IconChartLine',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    ENCOURS_MENSUEL_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: ENCOURS_AGENCE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
