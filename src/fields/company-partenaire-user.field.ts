import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COMPANY_PARTENAIRE_USER,
  MEMBER_CABINETS_PARTENAIRE,
} from 'src/constants/field-ids';

// Pivot du portail partenaire: le membre du workspace rattaché au cabinet.
// Le rôle Partenaire CGP ne voit que les enregistrements dont ce champ vaut
// l'utilisateur courant.
export default defineField({
  universalIdentifier: COMPANY_PARTENAIRE_USER,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'partenaireUser',
  label: 'Utilisateur partenaire',
  icon: 'IconUserShield',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  relationTargetFieldMetadataUniversalIdentifier: MEMBER_CABINETS_PARTENAIRE,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'partenaireUserId',
  },
});
