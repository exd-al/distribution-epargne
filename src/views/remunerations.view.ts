import { ViewSortDirection, ViewType, defineView } from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  REMUNERATION_COLLABORATEUR,
  REMUNERATION_LIBELLE,
  REMUNERATION_MOIS_DEBUT,
  REMUNERATION_MONTANT,
  REMUNERATION_STATUT,
  REMUNERATION_TAUX_PONDERE,
} from 'src/constants/field-ids';
import { REMUNERATION_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_REMUNERATIONS } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_REMUNERATIONS,
  name: 'Rémunérations variables',
  icon: 'IconCash',
  objectUniversalIdentifier: REMUNERATION_OBJECT_ID,
  type: ViewType.TABLE,
  position: 3,
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0021-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: REMUNERATION_MOIS_DEBUT,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_REMUNERATIONS, [
    { fieldMetadataUniversalIdentifier: REMUNERATION_LIBELLE, size: 240 },
    { fieldMetadataUniversalIdentifier: REMUNERATION_COLLABORATEUR, size: 200 },
    { fieldMetadataUniversalIdentifier: REMUNERATION_MOIS_DEBUT, size: 140 },
    { fieldMetadataUniversalIdentifier: REMUNERATION_TAUX_PONDERE, size: 150 },
    { fieldMetadataUniversalIdentifier: REMUNERATION_MONTANT, size: 150 },
    { fieldMetadataUniversalIdentifier: REMUNERATION_STATUT, size: 130 },
  ]),
});
