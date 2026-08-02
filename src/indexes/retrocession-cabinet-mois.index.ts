import { defineIndex } from 'twenty-sdk/define';

import {
  RETROCESSION_CABINET,
  RETROCESSION_MOIS,
  RETROCESSION_PRODUIT,
} from 'src/constants/field-ids';
import {
  INDEX_RETROCESSION_CABINET_MOIS,
  RETROCESSION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

// Le flux de commissions est rejouable, comme celui des encours: le SI peut renvoyer un
// mois déjà reçu pour le corriger. L'unicité sur le triplet garantit la correction en
// place plutôt que le doublon, y compris entre deux ingestions concurrentes.
export default defineIndex({
  universalIdentifier: INDEX_RETROCESSION_CABINET_MOIS,
  objectUniversalIdentifier: RETROCESSION_OBJECT_ID,
  isUnique: true,
  fields: [
    {
      universalIdentifier: 'ca1acf09-0011-4000-9000-000000000001',
      fieldUniversalIdentifier: RETROCESSION_CABINET,
    },
    {
      universalIdentifier: 'ca1acf09-0011-4000-9000-000000000002',
      fieldUniversalIdentifier: RETROCESSION_MOIS,
    },
    {
      universalIdentifier: 'ca1acf09-0011-4000-9000-000000000003',
      fieldUniversalIdentifier: RETROCESSION_PRODUIT,
    },
  ],
});
