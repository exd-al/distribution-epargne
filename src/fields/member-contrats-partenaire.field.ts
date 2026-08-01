import {
  FieldType,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { CONTRAT_PARTENAIRE_USER, MEMBER_CONTRATS_PARTENAIRE } from 'src/constants/field-ids';
import { CONTRAT_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: MEMBER_CONTRATS_PARTENAIRE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.RELATION,
  name: 'contratsPartenaire',
  label: 'Contrats du partenaire',
  icon: 'IconFileDescription',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: CONTRAT_OBJECT_ID,
  relationTargetFieldMetadataUniversalIdentifier: CONTRAT_PARTENAIRE_USER,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
