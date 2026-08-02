import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { MEMBER_CODE_AGENCE } from 'src/constants/field-ids';

// Mono-valué: un responsable multi-agences relève du périmètre régional, pas de ce champ.
// Les codes agence sont de la donnée et non une énumération, ils ne peuvent donc pas
// prendre la forme multi-select utilisée pour les régions.
export default defineField({
  universalIdentifier: MEMBER_CODE_AGENCE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
  type: FieldType.TEXT,
  name: 'codeAgence',
  label: "Code de l'agence",
  description:
    "Agence de rattachement, pour les rôles cloisonnés au périmètre d'une agence.",
  icon: 'IconBuildingStore',
  isNullable: true,
});
