import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import {
  AGENCE_OPPORTUNITES,
  OPPORTUNITE_AGENCE,
} from 'src/constants/field-ids';
import { AGENCE_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITE_AGENCE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.RELATION,
  name: 'agence',
  label: 'Agence',
  icon: 'IconBuildingStore',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: AGENCE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: AGENCE_OPPORTUNITES,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
    joinColumnName: 'agenceId',
  },
});
