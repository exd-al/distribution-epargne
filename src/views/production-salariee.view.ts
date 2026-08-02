import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  CONTRAT_AGENCE,
  CONTRAT_CANAL,
  CONTRAT_CLIENT,
  CONTRAT_CONSEILLER_SALARIE,
  CONTRAT_DATE_EFFET,
  CONTRAT_ENCOURS,
  CONTRAT_NUMERO,
  CONTRAT_PRIME_INITIALE,
  CONTRAT_PRODUIT,
  CONTRAT_STATUT,
} from 'src/constants/field-ids';
import { CONTRAT_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_PRODUCTION_SALARIEE } from 'src/constants/view-ids';

// Même objet contrat que le réseau CGP: seul `canalDistribution` sépare les deux
// productions, et les colonnes changent puisqu'un contrat salarié n'a pas de cabinet.
export default defineView({
  universalIdentifier: VIEW_PRODUCTION_SALARIEE,
  name: 'Production du réseau salarié',
  icon: 'IconFileDescription',
  objectUniversalIdentifier: CONTRAT_OBJECT_ID,
  type: ViewType.TABLE,
  position: 1,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0018-4000-9000-000000000001',
      fieldMetadataUniversalIdentifier: CONTRAT_CANAL,
      operand: ViewFilterOperand.IS,
      value: ['SALARIE'],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0018-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: CONTRAT_DATE_EFFET,
      direction: ViewSortDirection.DESC,
    },
  ],
  fields: buildViewFields(VIEW_PRODUCTION_SALARIEE, [
    { fieldMetadataUniversalIdentifier: CONTRAT_NUMERO, size: 160 },
    { fieldMetadataUniversalIdentifier: CONTRAT_CLIENT, size: 200 },
    { fieldMetadataUniversalIdentifier: CONTRAT_PRODUIT, size: 200 },
    { fieldMetadataUniversalIdentifier: CONTRAT_CONSEILLER_SALARIE, size: 200 },
    { fieldMetadataUniversalIdentifier: CONTRAT_AGENCE, size: 180 },
    { fieldMetadataUniversalIdentifier: CONTRAT_DATE_EFFET },
    { fieldMetadataUniversalIdentifier: CONTRAT_PRIME_INITIALE, size: 140 },
    { fieldMetadataUniversalIdentifier: CONTRAT_ENCOURS, size: 140 },
    { fieldMetadataUniversalIdentifier: CONTRAT_STATUT, size: 140 },
  ]),
});
