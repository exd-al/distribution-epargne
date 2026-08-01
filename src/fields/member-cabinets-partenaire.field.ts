import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_PARTENAIRE_USER,
  MEMBER_CABINETS_PARTENAIRE,
} from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: MEMBER_CABINETS_PARTENAIRE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'cabinetsPartenaire',
  label: 'Cabinets partenaire',
  icon: 'IconBuildingBank',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: COMPANY_PARTENAIRE_USER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
