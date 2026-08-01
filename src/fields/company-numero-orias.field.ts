import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { COMPANY_NUMERO_ORIAS } from 'src/constants/field-ids';

// Clé naturelle du cabinet: c'est l'identifiant utilisé par le flux du SI de gestion
// pour rapprocher les encours, et la référence du contrôle de conformité.
export default defineField({
  universalIdentifier: COMPANY_NUMERO_ORIAS,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.TEXT,
  name: 'numeroOrias',
  label: 'Numéro ORIAS',
  icon: 'IconIdBadge2',
  isNullable: true,
});
