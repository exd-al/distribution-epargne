import { ViewType, defineView } from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  PRODUIT_CODE,
  PRODUIT_FAMILLE,
  PRODUIT_GAMME,
  PRODUIT_NOM,
  PRODUIT_STATUT,
  PRODUIT_TAUX_RETROCESSION,
} from 'src/constants/field-ids';
import { PRODUIT_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_PRODUITS } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_PRODUITS,
  name: 'Produits',
  icon: 'IconPackage',
  objectUniversalIdentifier: PRODUIT_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  fields: buildViewFields(VIEW_PRODUITS, [
    { fieldMetadataUniversalIdentifier: PRODUIT_NOM, size: 240 },
    { fieldMetadataUniversalIdentifier: PRODUIT_CODE, size: 130 },
    { fieldMetadataUniversalIdentifier: PRODUIT_FAMILLE, size: 160 },
    { fieldMetadataUniversalIdentifier: PRODUIT_GAMME, size: 160 },
    { fieldMetadataUniversalIdentifier: PRODUIT_TAUX_RETROCESSION, size: 150 },
    { fieldMetadataUniversalIdentifier: PRODUIT_STATUT, size: 150 },
  ]),
});
