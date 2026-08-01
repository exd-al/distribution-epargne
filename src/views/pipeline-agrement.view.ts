import {
  AggregateOperations,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import {
  buildFiltreCabinet,
  buildViewFields,
  buildViewGroups,
} from 'src/constants/build-view-fields';
import { STATUTS_ACTIVITE } from 'src/constants/enums';
import {
  COMPANY_COLLECTE_YTD,
  COMPANY_INSPECTEUR,
  COMPANY_NUMERO_ORIAS,
  COMPANY_REGION,
  COMPANY_SEGMENT,
  COMPANY_STATUT_ACTIVITE,
} from 'src/constants/field-ids';
import { VIEW_PIPELINE_AGREMENT } from 'src/constants/view-ids';

// Le kanban du cycle de vie d'un distributeur: de l'agrément à la décollecte.
export default defineView({
  universalIdentifier: VIEW_PIPELINE_AGREMENT,
  name: 'Cycle de vie du réseau',
  icon: 'IconLayoutKanban',
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: ViewType.KANBAN,
  position: 1,
  mainGroupByFieldMetadataUniversalIdentifier: COMPANY_STATUT_ACTIVITE,
  kanbanAggregateOperation: AggregateOperations.SUM,
  kanbanAggregateOperationFieldMetadataUniversalIdentifier:
    COMPANY_COLLECTE_YTD,
  filters: [buildFiltreCabinet(VIEW_PIPELINE_AGREMENT, COMPANY_NUMERO_ORIAS)],
  groups: buildViewGroups(VIEW_PIPELINE_AGREMENT, STATUTS_ACTIVITE),
  fields: buildViewFields(VIEW_PIPELINE_AGREMENT, [
    {
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.fields.name
          .universalIdentifier,
      size: 220,
    },
    { fieldMetadataUniversalIdentifier: COMPANY_SEGMENT },
    { fieldMetadataUniversalIdentifier: COMPANY_REGION },
    { fieldMetadataUniversalIdentifier: COMPANY_COLLECTE_YTD },
    { fieldMetadataUniversalIdentifier: COMPANY_INSPECTEUR },
  ]),
});
