import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_VISITES,
  VISITE_CABINET,
} from 'src/constants/field-ids';
import {
  VISITE_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_VISITES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'visites',
  label: 'Visites',
  icon: 'IconCalendarEvent',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    VISITE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: VISITE_CABINET,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
