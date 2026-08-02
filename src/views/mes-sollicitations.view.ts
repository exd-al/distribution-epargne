import {
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  SOLLICITATION_DATE_ECHEANCE,
  SOLLICITATION_DATE_OUVERTURE,
  SOLLICITATION_OBJET,
  SOLLICITATION_REFERENCE,
  SOLLICITATION_REPONSE,
  SOLLICITATION_STATUT,
  SOLLICITATION_TYPE,
} from 'src/constants/field-ids';
import { SOLLICITATION_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_MES_SOLLICITATIONS } from 'src/constants/view-ids';

// Vue de l'espace CGP: pas de filtre sur l'utilisateur, le cloisonnement par ligne s'en
// charge. Les colonnes sont celles du cabinet: son message, la réponse, l'échéance.
export default defineView({
  universalIdentifier: VIEW_MES_SOLLICITATIONS,
  name: 'Mes sollicitations',
  icon: 'IconMessageQuestion',
  objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
  type: ViewType.TABLE,
  position: 2,
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0030-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: SOLLICITATION_DATE_OUVERTURE,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_MES_SOLLICITATIONS, [
    { fieldMetadataUniversalIdentifier: SOLLICITATION_REFERENCE, size: 160 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_OBJET, size: 280 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_TYPE, size: 190 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_STATUT, size: 170 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_DATE_OUVERTURE },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_DATE_ECHEANCE },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_REPONSE, size: 300 },
  ]),
});
