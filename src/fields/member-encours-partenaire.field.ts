import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { ENCOURS_PARTENAIRE_USER, MEMBER_ENCOURS_PARTENAIRE } from 'src/constants/field-ids';
import { ENCOURS_MENSUEL_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_ENCOURS_PARTENAIRE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'encoursPartenaire',
  label: 'Encours du partenaire',
  icon: 'IconChartLine',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: ENCOURS_PARTENAIRE_USER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
