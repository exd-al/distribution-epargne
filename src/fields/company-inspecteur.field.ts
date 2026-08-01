import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_INSPECTEUR,
  MEMBER_CABINETS_ANIMES,
} from 'src/constants/field-ids';

// Pivot du cloisonnement: un inspecteur régional ne voit que les cabinets
// dont il est l'animateur.
export default defineField({
  universalIdentifier: COMPANY_INSPECTEUR,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'inspecteurRegional',
  label: 'Inspecteur régional',
  icon: 'IconUserStar',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: MEMBER_CABINETS_ANIMES,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'inspecteurRegionalId',
  },
});
