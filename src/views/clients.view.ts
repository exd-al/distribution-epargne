import { ViewSortDirection, ViewType, defineView } from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  CLIENT_AGENCE,
  CLIENT_CONSEILLER,
  CLIENT_DATE_DERNIER_ENTRETIEN,
  CLIENT_ENCOURS_TOTAL,
  CLIENT_NOM,
  CLIENT_SEGMENT,
  CLIENT_STATUT_RELATION,
} from 'src/constants/field-ids';
import { CLIENT_FINAL_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_CLIENTS } from 'src/constants/view-ids';

export default defineView({
  universalIdentifier: VIEW_CLIENTS,
  name: 'Clients',
  icon: 'IconUserHeart',
  objectUniversalIdentifier: CLIENT_FINAL_OBJECT_ID,
  type: ViewType.TABLE,
  position: 0,
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0014-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: CLIENT_DATE_DERNIER_ENTRETIEN,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_CLIENTS, [
    { fieldMetadataUniversalIdentifier: CLIENT_NOM, size: 220 },
    { fieldMetadataUniversalIdentifier: CLIENT_SEGMENT, size: 160 },
    { fieldMetadataUniversalIdentifier: CLIENT_STATUT_RELATION, size: 150 },
    { fieldMetadataUniversalIdentifier: CLIENT_CONSEILLER, size: 200 },
    { fieldMetadataUniversalIdentifier: CLIENT_AGENCE, size: 200 },
    { fieldMetadataUniversalIdentifier: CLIENT_ENCOURS_TOTAL, size: 150 },
    { fieldMetadataUniversalIdentifier: CLIENT_DATE_DERNIER_ENTRETIEN },
  ]),
});
