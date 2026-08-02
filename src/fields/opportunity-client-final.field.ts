import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  CLIENT_OPPORTUNITES,
  OPPORTUNITE_CLIENT,
} from 'src/constants/field-ids';
import { CLIENT_FINAL_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITE_CLIENT,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'clientFinal',
  label: 'Client',
  icon: 'IconUserHeart',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: CLIENT_FINAL_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CLIENT_OPPORTUNITES,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'clientFinalId',
  },
});
