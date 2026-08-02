import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  CLIENT_OPPORTUNITES,
  OPPORTUNITE_CLIENT,
} from 'src/constants/field-ids';
import {
  CLIENT_FINAL_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: CLIENT_OPPORTUNITES,
  objectUniversalIdentifier:
    CLIENT_FINAL_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'opportunites',
  label: 'Opportunités',
  icon: 'IconTargetArrow',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITE_CLIENT,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
