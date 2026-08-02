import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  OBJECTIF_AGENCE,
  OBJECTIF_CIBLE_MONTANT,
  OBJECTIF_INDICATEUR,
  OBJECTIF_LIBELLE,
  OBJECTIF_NIVEAU,
  OBJECTIF_REALISE_MONTANT,
  OBJECTIF_STATUT,
  OBJECTIF_TAUX_ATTEINTE,
} from 'src/constants/field-ids';
import { OBJECTIF_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_OBJECTIFS_AGENCES } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_OBJECTIFS_AGENCES,
  name: 'Objectifs des agences',
  icon: 'IconBuildingStore',
  objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
  type: ViewType.TABLE,
  position: 1,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0020-4000-b000-000000000001',
      fieldMetadataUniversalIdentifier: OBJECTIF_NIVEAU,
      operand: ViewFilterOperand.IS,
      value: ['AGENCE'],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0020-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: OBJECTIF_TAUX_ATTEINTE,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_OBJECTIFS_AGENCES, [
    { fieldMetadataUniversalIdentifier: OBJECTIF_LIBELLE, size: 240 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_AGENCE, size: 200 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_INDICATEUR, size: 150 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_CIBLE_MONTANT, size: 140 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_REALISE_MONTANT, size: 140 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_TAUX_ATTEINTE, size: 120 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_STATUT, size: 130 },
  ]),
});
