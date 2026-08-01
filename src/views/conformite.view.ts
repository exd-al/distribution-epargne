import {
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  HABILITATION_CABINET,
  HABILITATION_CONSEILLER,
  HABILITATION_DATE_EXPIRATION,
  HABILITATION_LIBELLE,
  HABILITATION_STATUT,
  HABILITATION_TYPE,
} from 'src/constants/field-ids';
import { HABILITATION_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_CONFORMITE } from 'src/constants/view-ids';

// Toutes les pièces de conformité, la plus proche de l'expiration en tête.
export default defineView({
  universalIdentifier: VIEW_CONFORMITE,
  name: 'Échéances de conformité',
  icon: 'IconShieldCheck',
  objectUniversalIdentifier: HABILITATION_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0005-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: HABILITATION_DATE_EXPIRATION,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_CONFORMITE, [
    { fieldMetadataUniversalIdentifier: HABILITATION_LIBELLE, size: 220 },
    { fieldMetadataUniversalIdentifier: HABILITATION_TYPE, size: 170 },
    { fieldMetadataUniversalIdentifier: HABILITATION_CABINET, size: 200 },
    { fieldMetadataUniversalIdentifier: HABILITATION_CONSEILLER, size: 180 },
    { fieldMetadataUniversalIdentifier: HABILITATION_DATE_EXPIRATION },
    { fieldMetadataUniversalIdentifier: HABILITATION_STATUT, size: 130 },
  ]),
});
