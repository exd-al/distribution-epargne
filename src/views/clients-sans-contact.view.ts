import {
  ViewFilterOperand,
  ViewSortDirection,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import { buildViewFields } from 'src/constants/build-view-fields';
import {
  CLIENT_AGENCE,
  CLIENT_CONSEILLER,
  CLIENT_DATE_DERNIER_ENTRETIEN,
  CLIENT_ENCOURS_TOTAL,
  CLIENT_NOM,
  CLIENT_SEGMENT,
  CLIENT_STATUT_RELATION,
  CLIENT_TELEPHONES,
} from 'src/constants/field-ids';
import { CLIENT_FINAL_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_CLIENTS_SANS_CONTACT } from 'src/constants/view-ids';

// La liste de rappel du conseiller: les clients acquis dont l'entretien est le plus
// ancien. Les prospects en sont exclus, ils relèvent du pipeline de souscription.
export default defineView({
  universalIdentifier: VIEW_CLIENTS_SANS_CONTACT,
  name: 'Clients à rappeler',
  icon: 'IconPhoneCall',
  objectUniversalIdentifier: CLIENT_FINAL_OBJECT_ID,
  type: ViewType.TABLE,
  position: 1,
  filters: [
    {
      universalIdentifier: 'ca1acf01-0017-4000-9000-000000000001',
      fieldMetadataUniversalIdentifier: CLIENT_STATUT_RELATION,
      operand: ViewFilterOperand.IS,
      value: ['CLIENT'],
    },
  ],
  sorts: [
    {
      universalIdentifier: 'ca1acf01-0017-4000-a000-000000000001',
      fieldMetadataUniversalIdentifier: CLIENT_DATE_DERNIER_ENTRETIEN,
      direction: ViewSortDirection.ASC,
    },
  ],
  fields: buildViewFields(VIEW_CLIENTS_SANS_CONTACT, [
    { fieldMetadataUniversalIdentifier: CLIENT_NOM, size: 220 },
    { fieldMetadataUniversalIdentifier: CLIENT_DATE_DERNIER_ENTRETIEN },
    { fieldMetadataUniversalIdentifier: CLIENT_SEGMENT, size: 160 },
    { fieldMetadataUniversalIdentifier: CLIENT_ENCOURS_TOTAL, size: 150 },
    { fieldMetadataUniversalIdentifier: CLIENT_TELEPHONES, size: 180 },
    { fieldMetadataUniversalIdentifier: CLIENT_CONSEILLER, size: 200 },
    { fieldMetadataUniversalIdentifier: CLIENT_AGENCE, size: 200 },
  ]),
});
