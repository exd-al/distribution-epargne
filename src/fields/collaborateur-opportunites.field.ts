import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COLLABORATEUR_OPPORTUNITES,
  OPPORTUNITE_CONSEILLER,
} from 'src/constants/field-ids';
import {
  COLLABORATEUR_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COLLABORATEUR_OPPORTUNITES,
  objectUniversalIdentifier:
    COLLABORATEUR_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'opportunites',
  label: 'Opportunités',
  icon: 'IconTargetArrow',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: OPPORTUNITE_CONSEILLER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
