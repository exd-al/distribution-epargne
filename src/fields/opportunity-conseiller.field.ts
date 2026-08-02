import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  COLLABORATEUR_OPPORTUNITES,
  OPPORTUNITE_CONSEILLER,
} from 'src/constants/field-ids';
import { COLLABORATEUR_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITE_CONSEILLER,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'conseillerSalarie',
  label: 'Conseiller salarié',
  icon: 'IconUserCog',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: COLLABORATEUR_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: COLLABORATEUR_OPPORTUNITES,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'conseillerSalarieId',
  },
});
