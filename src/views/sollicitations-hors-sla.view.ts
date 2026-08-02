import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  SOLLICITATION_CABINET,
  SOLLICITATION_DATE_ECHEANCE,
  SOLLICITATION_DATE_OUVERTURE,
  SOLLICITATION_HORS_SLA,
  SOLLICITATION_INSPECTEUR,
  SOLLICITATION_OBJET,
  SOLLICITATION_PRIORITE,
  SOLLICITATION_REFERENCE,
  SOLLICITATION_STATUT,
} from 'src/constants/field-ids';
import { SOLLICITATION_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_SOLLICITATIONS_HORS_SLA } from 'src/constants/view-ids';

// Le drapeau est posé par le cron: il est matérialisé sur la ligne, donc filtrable et
// triable, ce qu'un délai recalculé à l'affichage ne serait pas.
export default defineView({
  universalIdentifier: VIEW_SOLLICITATIONS_HORS_SLA,
  name: 'Sollicitations hors SLA',
  icon: 'IconAlarm',
  objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
  type: ViewType.TABLE,
  position: 1,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0027-4000-b000-000000000001',
      fieldMetadataUniversalIdentifier: SOLLICITATION_HORS_SLA,
      operand: ViewFilterOperand.IS,
      value: true,
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0027-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: SOLLICITATION_DATE_ECHEANCE,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_SOLLICITATIONS_HORS_SLA, [
    { fieldMetadataUniversalIdentifier: SOLLICITATION_REFERENCE, size: 160 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_OBJET, size: 260 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_CABINET, size: 200 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_PRIORITE, size: 120 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_STATUT, size: 160 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_DATE_OUVERTURE },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_DATE_ECHEANCE },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_INSPECTEUR, size: 170 },
  ]),
});
