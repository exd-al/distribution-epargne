import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  AGENCE_DIRECTEUR_REGIONAL,
  MEMBER_AGENCES_DIRIGEES,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_AGENCES_DIRIGEES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
      .universalIdentifier,
  type: FieldType.RELATION,
  name: 'agencesDirigees',
  label: 'Agences dirigées',
  icon: 'IconBuildingStore',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    AGENCE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: AGENCE_DIRECTEUR_REGIONAL,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
