import { AggregateOperations, ViewType, defineView } from 'twenty-sdk/define';

import {
  buildViewFields,
  buildViewGroups,
} from 'src/constants/build-view-fields';
import { STATUTS_CAMPAGNE } from 'src/constants/enums';
import {
  CAMPAGNE_BUDGET,
  CAMPAGNE_DATE_DEBUT,
  CAMPAGNE_NOM,
  CAMPAGNE_OBJECTIF_COLLECTE,
  CAMPAGNE_REGION_CIBLE,
  CAMPAGNE_STATUT,
  CAMPAGNE_TYPE,
} from 'src/constants/field-ids';
import { CAMPAGNE_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_CAMPAGNES } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_CAMPAGNES,
  name: "Campagnes d'animation",
  icon: 'IconSpeakerphone',
  objectUniversalIdentifier: CAMPAGNE_OBJECT_ID,
  type: ViewType.KANBAN,
  position: 0,
  mainGroupByFieldMetadataUniversalIdentifier: CAMPAGNE_STATUT,
  kanbanAggregateOperation: AggregateOperations.SUM,
  kanbanAggregateOperationFieldMetadataUniversalIdentifier: CAMPAGNE_BUDGET,
  groups: buildViewGroups(VIEW_CAMPAGNES, STATUTS_CAMPAGNE),
  fields: buildViewFields(VIEW_CAMPAGNES, [
    { fieldMetadataUniversalIdentifier: CAMPAGNE_NOM, size: 240 },
    { fieldMetadataUniversalIdentifier: CAMPAGNE_TYPE, size: 160 },
    { fieldMetadataUniversalIdentifier: CAMPAGNE_REGION_CIBLE, size: 170 },
    { fieldMetadataUniversalIdentifier: CAMPAGNE_DATE_DEBUT },
    { fieldMetadataUniversalIdentifier: CAMPAGNE_BUDGET, size: 130 },
    { fieldMetadataUniversalIdentifier: CAMPAGNE_OBJECTIF_COLLECTE, size: 150 },
  ]),
});
