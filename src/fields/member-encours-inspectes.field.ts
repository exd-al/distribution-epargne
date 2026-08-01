import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { ENCOURS_INSPECTEUR, MEMBER_ENCOURS_INSPECTES } from 'src/constants/field-ids';
import { ENCOURS_MENSUEL_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_ENCOURS_INSPECTES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'encoursInspectes',
  label: 'Encours animés',
  icon: 'IconChartLine',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: ENCOURS_INSPECTEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
