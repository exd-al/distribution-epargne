import {
  FieldType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineField,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import { COMPANY_STATUT_ACTIVITE } from 'src/constants/field-ids';

// Recalculé par le cron `recalcul-statut-activite` à partir des encours mensuels
// et de la date de dernier contact. Ne pas le saisir à la main.
export default defineField({
  universalIdentifier: COMPANY_STATUT_ACTIVITE,
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.SELECT,
  name: 'statutActivite',
  label: "Statut d'activité",
  icon: 'IconActivityHeartbeat',
  isNullable: true,
  options: buildOptions(COMPANY_STATUT_ACTIVITE, [
    { value: 'EN_AGREMENT', label: 'En agrément', color: 'blue' },
    { value: 'ACTIF', label: 'Actif', color: 'green' },
    { value: 'DORMANT', label: 'Dormant', color: 'orange' },
    { value: 'DECOLLECTE', label: 'En décollecte', color: 'red' },
  ]),
});
