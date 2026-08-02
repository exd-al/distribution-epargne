import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  OBJECTIF_CIBLE_MONTANT,
  OBJECTIF_COLLABORATEUR,
  OBJECTIF_INDICATEUR,
  OBJECTIF_LIBELLE,
  OBJECTIF_NIVEAU,
  OBJECTIF_REALISE_MONTANT,
  OBJECTIF_STATUT,
  OBJECTIF_TAUX_ATTEINTE,
} from 'src/constants/field-ids';
import { OBJECTIF_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_OBJECTIFS_CONSEILLERS } from 'src/constants/view-ids';

// Filtrée sur le niveau: mélanger conseillers, agences et régions dans une même liste
// additionnerait trois fois la même production.
export default defineView({
  universalIdentifier: VIEW_OBJECTIFS_CONSEILLERS,
  name: 'Objectifs des conseillers',
  icon: 'IconTargetArrow',
  objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0019-4000-b000-000000000001',
      fieldMetadataUniversalIdentifier: OBJECTIF_NIVEAU,
      operand: ViewFilterOperand.IS,
      value: ['CONSEILLER'],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0019-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: OBJECTIF_TAUX_ATTEINTE,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_OBJECTIFS_CONSEILLERS, [
    { fieldMetadataUniversalIdentifier: OBJECTIF_LIBELLE, size: 240 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_COLLABORATEUR, size: 200 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_INDICATEUR, size: 150 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_CIBLE_MONTANT, size: 140 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_REALISE_MONTANT, size: 140 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_TAUX_ATTEINTE, size: 120 },
    { fieldMetadataUniversalIdentifier: OBJECTIF_STATUT, size: 130 },
  ]),
});
