import { defineIndex } from 'twenty-sdk/define';

import { ENCOURS_CABINET, ENCOURS_MOIS } from 'src/constants/field-ids';
import {
  ENCOURS_MENSUEL_OBJECT_ID,
  INDEX_ENCOURS_CABINET_MOIS,
} from 'src/constants/universal-identifiers';

// La table de faits est alimentée par un flux mensuel rejouable: le SI peut renvoyer un
// mois déjà reçu pour le corriger. `ingest-encours` simule l'unicité en interrogeant
// avant d'écrire, ce qui n'empêche pas deux ingestions concurrentes de créer un doublon.
// L'index le garantit vraiment, et accélère au passage la lecture par cabinet des crons.
export default defineIndex({
  universalIdentifier: INDEX_ENCOURS_CABINET_MOIS,
  objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
  isUnique: true,
  fields: [
    {
      universalIdentifier: 'ca1acf09-0005-4000-9000-000000000001',
      fieldUniversalIdentifier: ENCOURS_CABINET,
    },
    {
      universalIdentifier: 'ca1acf09-0005-4000-9000-000000000002',
      fieldUniversalIdentifier: ENCOURS_MOIS,
    },
  ],
});
