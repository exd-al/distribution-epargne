import { ViewType, defineView } from 'twenty-sdk/define';

import { buildViewFields, buildViewGroups } from 'src/constants/build-view-fields';
import { STATUTS_SOLLICITATION } from 'src/constants/enums';
import {
  SOLLICITATION_CABINET,
  SOLLICITATION_DATE_ECHEANCE,
  SOLLICITATION_INSPECTEUR,
  SOLLICITATION_OBJET,
  SOLLICITATION_PRIORITE,
  SOLLICITATION_REFERENCE,
  SOLLICITATION_STATUT,
  SOLLICITATION_TYPE,
} from 'src/constants/field-ids';
import { SOLLICITATION_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_SOLLICITATIONS_OUVERTES } from 'src/constants/view-ids';

// Le flux courant de la relation cabinet, colonne par étape de traitement.
export default defineView({
  universalIdentifier: VIEW_SOLLICITATIONS_OUVERTES,
  name: 'Sollicitations en cours',
  icon: 'IconLayoutKanban',
  objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
  type: ViewType.KANBAN,
  position: 0,
  mainGroupByFieldMetadataUniversalIdentifier: SOLLICITATION_STATUT,
  groups: buildViewGroups(VIEW_SOLLICITATIONS_OUVERTES, STATUTS_SOLLICITATION),
  fields: buildViewFields(VIEW_SOLLICITATIONS_OUVERTES, [
    { fieldMetadataUniversalIdentifier: SOLLICITATION_REFERENCE, size: 160 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_OBJET, size: 260 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_TYPE, size: 180 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_CABINET, size: 200 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_PRIORITE, size: 120 },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_DATE_ECHEANCE },
    { fieldMetadataUniversalIdentifier: SOLLICITATION_INSPECTEUR, size: 170 },
  ]),
});
