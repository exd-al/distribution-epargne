import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { COMPANY_DEMANDES, DEMANDE_CABINET } from 'src/constants/field-ids';
import { DEMANDE_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_DEMANDES,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'demandes',
  label: 'Demandes',
  icon: 'IconFileImport',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: DEMANDE_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: DEMANDE_CABINET,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
