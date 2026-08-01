import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { CONTRAT_INSPECTEUR, MEMBER_CONTRATS_INSPECTES } from 'src/constants/field-ids';
import { CONTRAT_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_CONTRATS_INSPECTES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'contratsInspectes',
  label: 'Contrats animés',
  icon: 'IconFileDescription',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: CONTRAT_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CONTRAT_INSPECTEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
