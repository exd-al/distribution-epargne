import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  AGENCE_CLIENTS,
  CLIENT_AGENCE,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
  CLIENT_FINAL_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: AGENCE_CLIENTS,
  objectUniversalIdentifier:
    AGENCE_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'clients',
  label: 'Clients',
  icon: 'IconUserHeart',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    CLIENT_FINAL_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CLIENT_AGENCE,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
