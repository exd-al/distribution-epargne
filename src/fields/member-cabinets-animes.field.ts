import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_INSPECTEUR,
  MEMBER_CABINETS_ANIMES,
} from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: MEMBER_CABINETS_ANIMES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'cabinetsAnimes',
  label: 'Cabinets animés',
  icon: 'IconBuildingBank',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: COMPANY_INSPECTEUR,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
