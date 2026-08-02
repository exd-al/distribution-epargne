import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  RETROCESSION_ASSIETTE,
  RETROCESSION_CABINET,
  RETROCESSION_LIBELLE,
  RETROCESSION_MOIS,
  RETROCESSION_MONTANT_BRUT,
  RETROCESSION_MONTANT_NET,
  RETROCESSION_PRODUIT,
  RETROCESSION_STATUT,
  RETROCESSION_TAUX,
} from 'src/constants/field-ids';
import { RETROCESSION_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_RETROCESSIONS_A_PAYER } from 'src/constants/view-ids';

// Ce que l'assureur doit à son réseau, mois le plus récent en tête.
export default defineView({
  universalIdentifier: VIEW_RETROCESSIONS_A_PAYER,
  name: 'Rétrocessions à payer',
  icon: 'IconCoins',
  objectUniversalIdentifier: RETROCESSION_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0028-4000-b000-000000000001',
      fieldMetadataUniversalIdentifier: RETROCESSION_STATUT,
      operand: ViewFilterOperand.IS,
      value: ['A_PAYER'],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0028-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: RETROCESSION_MOIS,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_RETROCESSIONS_A_PAYER, [
    { fieldMetadataUniversalIdentifier: RETROCESSION_LIBELLE, size: 260 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_MOIS },
    { fieldMetadataUniversalIdentifier: RETROCESSION_CABINET, size: 200 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_PRODUIT, size: 180 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_ASSIETTE, size: 150 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_TAUX, size: 110 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_MONTANT_BRUT, size: 150 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_MONTANT_NET, size: 150 },
  ]),
});
