import {
  FieldType,
  RelationType,
  defineField,
} from 'twenty-sdk/define';

import {
  CLIENT_CONSEILLER,
  COLLABORATEUR_CLIENTS,
} from 'src/constants/field-ids';
import {
  CLIENT_FINAL_OBJECT_ID,
  COLLABORATEUR_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COLLABORATEUR_CLIENTS,
  objectUniversalIdentifier:
    COLLABORATEUR_OBJECT_ID,
  type: FieldType.RELATION,
  name: 'clients',
  label: 'Clients',
  icon: 'IconUserHeart',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier:
    CLIENT_FINAL_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CLIENT_CONSEILLER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
