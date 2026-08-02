import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { MEMBER_MATRICULE } from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: MEMBER_MATRICULE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.TEXT,
  name: 'matriculeCollaborateur',
  label: 'Matricule',
  description:
    "Matricule du collaborateur salarié, pour les rôles cloisonnés au portefeuille d'un conseiller.",
  icon: 'IconId',
  isNullable: true,
});
