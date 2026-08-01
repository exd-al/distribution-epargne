import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  ENCOURS_PRODUIT,
  PRODUIT_ENCOURS_MENSUELS,
} from 'src/constants/field-ids';
import {
  ENCOURS_MENSUEL_OBJECT_ID,
  PRODUIT_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: PRODUIT_ENCOURS_MENSUELS,
  objectUniversalIdentifier:
    PRODUIT_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'encoursMensuels',
  label: 'Encours mensuels',
  icon: 'IconChartLine',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    ENCOURS_MENSUEL_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: ENCOURS_PRODUIT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
