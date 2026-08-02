import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  DEMANDE_DATE_SOUMISSION,
  DEMANDE_EMAIL_CONTACT,
  DEMANDE_INSPECTEUR,
  DEMANDE_MESSAGE_CABINET,
  DEMANDE_RAISON_SOCIALE,
  DEMANDE_REFERENCE,
  DEMANDE_STATUT,
  DEMANDE_TYPE,
} from 'src/constants/field-ids';
import { DEMANDE_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_DEMANDES_COMPLEMENT } from 'src/constants/view-ids';

// Les dossiers rendus au cabinet: la balle est dans son camp, mais le délai court
// toujours pour l'assureur. La plus ancienne demande en tête.
export default defineView({
  universalIdentifier: VIEW_DEMANDES_COMPLEMENT,
  name: 'Complément demandé',
  icon: 'IconMailForward',
  objectUniversalIdentifier: DEMANDE_OBJECT_ID,
  type: ViewType.TABLE,
  position: 1,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0024-4000-b000-000000000001',
      fieldMetadataUniversalIdentifier: DEMANDE_STATUT,
      operand: ViewFilterOperand.IS,
      value: ['COMPLEMENT_REQUIS'],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0024-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: DEMANDE_DATE_SOUMISSION,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_DEMANDES_COMPLEMENT, [
    { fieldMetadataUniversalIdentifier: DEMANDE_REFERENCE, size: 160 },
    { fieldMetadataUniversalIdentifier: DEMANDE_RAISON_SOCIALE, size: 220 },
    { fieldMetadataUniversalIdentifier: DEMANDE_TYPE, size: 180 },
    { fieldMetadataUniversalIdentifier: DEMANDE_MESSAGE_CABINET, size: 280 },
    { fieldMetadataUniversalIdentifier: DEMANDE_EMAIL_CONTACT, size: 200 },
    { fieldMetadataUniversalIdentifier: DEMANDE_DATE_SOUMISSION },
    { fieldMetadataUniversalIdentifier: DEMANDE_INSPECTEUR, size: 170 },
  ]),
});
