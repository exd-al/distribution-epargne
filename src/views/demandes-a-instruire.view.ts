import { ViewType, defineView } from 'twenty-sdk/define';

import { buildViewFields, buildViewGroups } from 'src/constants/build-view-fields';
import { STATUTS_DEMANDE } from 'src/constants/enums';
import {
  DEMANDE_CABINET,
  DEMANDE_DATE_SOUMISSION,
  DEMANDE_INSPECTEUR,
  DEMANDE_RAISON_SOCIALE,
  DEMANDE_REFERENCE,
  DEMANDE_REGION,
  DEMANDE_STATUT,
  DEMANDE_TYPE,
} from 'src/constants/field-ids';
import { DEMANDE_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_DEMANDES_A_INSTRUIRE } from 'src/constants/view-ids';

// Le plan de charge de l'instruction: une colonne par étape du circuit, du dépôt à la
// clôture. C'est la vue de travail de l'inspecteur régional.
export default defineView({
  universalIdentifier: VIEW_DEMANDES_A_INSTRUIRE,
  name: 'Demandes à instruire',
  icon: 'IconLayoutKanban',
  objectUniversalIdentifier: DEMANDE_OBJECT_ID,
  type: ViewType.KANBAN,
  position: 0,
  mainGroupByFieldMetadataUniversalIdentifier: DEMANDE_STATUT,
  groups: buildViewGroups(VIEW_DEMANDES_A_INSTRUIRE, STATUTS_DEMANDE),
  fields: buildViewFields(VIEW_DEMANDES_A_INSTRUIRE, [
    { fieldMetadataUniversalIdentifier: DEMANDE_REFERENCE, size: 160 },
    { fieldMetadataUniversalIdentifier: DEMANDE_RAISON_SOCIALE, size: 220 },
    { fieldMetadataUniversalIdentifier: DEMANDE_TYPE, size: 180 },
    { fieldMetadataUniversalIdentifier: DEMANDE_REGION, size: 150 },
    { fieldMetadataUniversalIdentifier: DEMANDE_DATE_SOUMISSION },
    { fieldMetadataUniversalIdentifier: DEMANDE_CABINET, size: 200 },
    { fieldMetadataUniversalIdentifier: DEMANDE_INSPECTEUR, size: 170 },
  ]),
});
