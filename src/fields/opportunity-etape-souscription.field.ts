import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import { OPPORTUNITE_ETAPE } from 'src/constants/field-ids';

// Champ propre plutôt que les options du champ standard `stage`: modifier les options
// d'un champ standard est une opération à risque, non validée dans ce périmètre.
export default defineField({
  universalIdentifier: OPPORTUNITE_ETAPE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'etapeSouscription',
  label: 'Étape de souscription',
  icon: 'IconProgressCheck',
  isNullable: true,
  options: buildOptions(OPPORTUNITE_ETAPE, [
    { value: 'PROJET', label: 'Projet', color: 'gray' },
    {
      value: 'RDV_DECOUVERTE',
      label: 'Rendez-vous de découverte',
      color: 'blue',
    },
    { value: 'PROPOSITION', label: 'Proposition remise', color: 'turquoise' },
    { value: 'DOSSIER_TRANSMIS', label: 'Dossier transmis', color: 'yellow' },
    { value: 'SOUSCRIT', label: 'Souscrit', color: 'green' },
    { value: 'ABANDON', label: 'Abandon', color: 'red' },
  ]),
});
