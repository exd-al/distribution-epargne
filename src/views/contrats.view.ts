import {
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  CONTRAT_CABINET,
  CONTRAT_CONSEILLER,
  CONTRAT_DATE_EFFET,
  CONTRAT_ENCOURS,
  CONTRAT_NUMERO,
  CONTRAT_PART_UC,
  CONTRAT_PRIME_INITIALE,
  CONTRAT_PRODUIT,
  CONTRAT_STATUT,
} from 'src/constants/field-ids';
import { CONTRAT_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_CONTRATS } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_CONTRATS,
  name: 'Contrats',
  icon: 'IconFileDescription',
  objectUniversalIdentifier: CONTRAT_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0006-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: CONTRAT_DATE_EFFET,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_CONTRATS, [
    { fieldMetadataUniversalIdentifier: CONTRAT_NUMERO, size: 160 },
    { fieldMetadataUniversalIdentifier: CONTRAT_CABINET, size: 200 },
    { fieldMetadataUniversalIdentifier: CONTRAT_PRODUIT, size: 200 },
    { fieldMetadataUniversalIdentifier: CONTRAT_CONSEILLER, size: 180 },
    { fieldMetadataUniversalIdentifier: CONTRAT_DATE_EFFET },
    { fieldMetadataUniversalIdentifier: CONTRAT_PRIME_INITIALE, size: 140 },
    { fieldMetadataUniversalIdentifier: CONTRAT_ENCOURS, size: 140 },
    { fieldMetadataUniversalIdentifier: CONTRAT_PART_UC, size: 110 },
    { fieldMetadataUniversalIdentifier: CONTRAT_STATUT, size: 140 },
  ]),
});
