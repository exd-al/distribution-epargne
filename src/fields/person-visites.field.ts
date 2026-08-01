import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  PERSON_VISITES,
  VISITE_INTERLOCUTEUR,
} from 'src/constants/field-ids';
import {
  VISITE_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: PERSON_VISITES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.RELATION,
  name: 'visites',
  label: 'Visites',
  icon: 'IconCalendarEvent',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    VISITE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: VISITE_INTERLOCUTEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
