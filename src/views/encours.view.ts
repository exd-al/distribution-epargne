import {
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  ENCOURS_CABINET,
  ENCOURS_COLLECTE_BRUTE,
  ENCOURS_COLLECTE_NETTE,
  ENCOURS_FIN_MOIS,
  ENCOURS_LIBELLE,
  ENCOURS_MOIS,
  ENCOURS_PRODUIT,
  ENCOURS_RACHATS,
} from 'src/constants/field-ids';
import { ENCOURS_MENSUEL_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_ENCOURS } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_ENCOURS,
  name: 'Encours mensuels',
  icon: 'IconChartLine',
  objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0009-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: ENCOURS_MOIS,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_ENCOURS, [
    { fieldMetadataUniversalIdentifier: ENCOURS_LIBELLE, size: 260 },
    { fieldMetadataUniversalIdentifier: ENCOURS_MOIS },
    { fieldMetadataUniversalIdentifier: ENCOURS_CABINET, size: 200 },
    { fieldMetadataUniversalIdentifier: ENCOURS_PRODUIT, size: 180 },
    { fieldMetadataUniversalIdentifier: ENCOURS_COLLECTE_BRUTE, size: 140 },
    { fieldMetadataUniversalIdentifier: ENCOURS_RACHATS, size: 130 },
    { fieldMetadataUniversalIdentifier: ENCOURS_COLLECTE_NETTE, size: 140 },
    { fieldMetadataUniversalIdentifier: ENCOURS_FIN_MOIS, size: 150 },
  ]),
});
