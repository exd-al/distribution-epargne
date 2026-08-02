import { ViewType, defineView } from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  AGENCE_CODE,
  AGENCE_EFFECTIF_CIBLE,
  AGENCE_NOM,
  AGENCE_REGION,
  AGENCE_RESPONSABLE,
  AGENCE_STATUT,
  AGENCE_TYPE,
} from 'src/constants/field-ids';
import { AGENCE_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_AGENCES } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_AGENCES,
  name: 'Agences',
  icon: 'IconBuildingStore',
  objectUniversalIdentifier: AGENCE_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  fields: buildViewFields(VIEW_AGENCES, [
    { fieldMetadataUniversalIdentifier: AGENCE_NOM, size: 220 },
    { fieldMetadataUniversalIdentifier: AGENCE_CODE, size: 130 },
    { fieldMetadataUniversalIdentifier: AGENCE_REGION, size: 170 },
    { fieldMetadataUniversalIdentifier: AGENCE_TYPE, size: 150 },
    { fieldMetadataUniversalIdentifier: AGENCE_STATUT, size: 140 },
    { fieldMetadataUniversalIdentifier: AGENCE_RESPONSABLE, size: 180 },
    { fieldMetadataUniversalIdentifier: AGENCE_EFFECTIF_CIBLE, size: 120 },
  ]),
});
