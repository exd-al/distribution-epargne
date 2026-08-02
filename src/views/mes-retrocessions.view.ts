import {
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  RETROCESSION_DATE_PAIEMENT,
  RETROCESSION_LIBELLE,
  RETROCESSION_MOIS,
  RETROCESSION_MONTANT_NET,
  RETROCESSION_PRODUIT,
  RETROCESSION_REFERENCE_REGLEMENT,
  RETROCESSION_STATUT,
  RETROCESSION_TAUX,
} from 'src/constants/field-ids';
import { RETROCESSION_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_MES_RETROCESSIONS } from 'src/constants/view-ids';

// Vue de l'espace CGP: pas de filtre sur l'utilisateur, le cloisonnement par ligne s'en
// charge. Pas de colonne cabinet non plus, le partenaire n'en voit qu'un: le sien.
export default defineView({
  universalIdentifier: VIEW_MES_RETROCESSIONS,
  name: 'Mes rétrocessions',
  icon: 'IconCoins',
  objectUniversalIdentifier: RETROCESSION_OBJECT_ID,
  type: ViewType.TABLE,
  position: 1,
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0031-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: RETROCESSION_MOIS,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_MES_RETROCESSIONS, [
    { fieldMetadataUniversalIdentifier: RETROCESSION_LIBELLE, size: 260 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_MOIS },
    { fieldMetadataUniversalIdentifier: RETROCESSION_PRODUIT, size: 180 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_TAUX, size: 110 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_MONTANT_NET, size: 150 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_STATUT, size: 140 },
    { fieldMetadataUniversalIdentifier: RETROCESSION_DATE_PAIEMENT },
    {
      fieldMetadataUniversalIdentifier: RETROCESSION_REFERENCE_REGLEMENT,
      size: 180,
    },
  ]),
});
