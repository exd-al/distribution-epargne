import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import { OPPORTUNITE_TYPE_PIPELINE } from 'src/constants/field-ids';

export default defineField({
  universalIdentifier: OPPORTUNITE_TYPE_PIPELINE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'typePipeline',
  label: 'Type de pipeline',
  icon: 'IconRoute',
  isNullable: true,
  options: buildOptions(OPPORTUNITE_TYPE_PIPELINE, [
    { value: 'RESEAU_CGP', label: 'Réseau CGP', color: 'blue' },
    { value: 'RESEAU_SALARIE', label: 'Réseau salarié', color: 'green' },
  ]),
});
