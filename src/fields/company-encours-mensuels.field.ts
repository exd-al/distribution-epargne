import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_ENCOURS_MENSUELS,
  ENCOURS_CABINET,
} from 'src/constants/field-ids';
import {
  ENCOURS_MENSUEL_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_ENCOURS_MENSUELS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'encoursMensuels',
  label: 'Encours mensuels',
  icon: 'IconChartLine',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    ENCOURS_MENSUEL_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: ENCOURS_CABINET,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
