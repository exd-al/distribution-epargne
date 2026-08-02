import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  AGENCE_OPPORTUNITES,
  OPPORTUNITE_AGENCE,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: AGENCE_OPPORTUNITES,
  objectUniversalIdentifier:
    AGENCE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'opportunites',
  label: 'Opportunités',
  icon: 'IconTargetArrow',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITE_AGENCE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
