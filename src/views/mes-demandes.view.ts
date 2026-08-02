import {
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  DEMANDE_DATE_DECISION,
  DEMANDE_DATE_SOUMISSION,
  DEMANDE_MESSAGE_CABINET,
  DEMANDE_PIECES,
  DEMANDE_REFERENCE,
  DEMANDE_STATUT,
  DEMANDE_TYPE,
} from 'src/constants/field-ids';
import { DEMANDE_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_MES_DEMANDES } from 'src/constants/view-ids';

// Vue de l'espace CGP. Elle ne porte **aucun filtre sur l'utilisateur**: c'est le
// cloisonnement par ligne qui restreint ce que le cabinet lit, et un filtre de vue,
// modifiable par n'importe qui, ne serait de toute façon pas un contrôle d'accès.
// Elle se distingue par ses colonnes: rien de l'instruction interne n'y figure.
export default defineView({
  universalIdentifier: VIEW_MES_DEMANDES,
  name: 'Mes demandes',
  icon: 'IconFileImport',
  objectUniversalIdentifier: DEMANDE_OBJECT_ID,
  type: ViewType.TABLE,
  position: 2,
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0029-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: DEMANDE_DATE_SOUMISSION,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_MES_DEMANDES, [
    { fieldMetadataUniversalIdentifier: DEMANDE_REFERENCE, size: 160 },
    { fieldMetadataUniversalIdentifier: DEMANDE_TYPE, size: 180 },
    { fieldMetadataUniversalIdentifier: DEMANDE_STATUT, size: 170 },
    { fieldMetadataUniversalIdentifier: DEMANDE_DATE_SOUMISSION },
    { fieldMetadataUniversalIdentifier: DEMANDE_MESSAGE_CABINET, size: 300 },
    { fieldMetadataUniversalIdentifier: DEMANDE_PIECES, size: 180 },
    { fieldMetadataUniversalIdentifier: DEMANDE_DATE_DECISION },
  ]),
});
