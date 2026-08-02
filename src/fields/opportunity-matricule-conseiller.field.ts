import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { OPPORTUNITE_MATRICULE_CONSEILLER } from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: OPPORTUNITE_MATRICULE_CONSEILLER,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.TEXT,
  name: 'matriculeConseiller',
  label: 'Matricule du conseiller',
  icon: 'IconId',
  isNullable: true,
});
