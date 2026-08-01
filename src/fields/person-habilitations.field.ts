import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  HABILITATION_CONSEILLER,
  PERSON_HABILITATIONS,
} from 'src/constants/field-ids';
import {
  HABILITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: PERSON_HABILITATIONS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.RELATION,
  name: 'habilitations',
  label: 'Habilitations',
  icon: 'IconShieldCheck',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    HABILITATION_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: HABILITATION_CONSEILLER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
