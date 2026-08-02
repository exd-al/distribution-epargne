import { defineIndex } from 'twenty-sdk/define';

import { DEMANDE_REFERENCE } from 'src/constants/field-ids';
import {
  DEMANDE_OBJECT_ID,
  INDEX_DEMANDE_REFERENCE,
} from 'src/constants/universal-identifiers';

// La route publique de dépôt est rejouable: un formulaire renvoyé deux fois porte la même
// référence. L'idempotence repose sur cette unicité, une vérification applicative avant
// écriture ne survivant pas à deux soumissions concurrentes.
export default defineIndex({
  universalIdentifier: INDEX_DEMANDE_REFERENCE,
  objectUniversalIdentifier: DEMANDE_OBJECT_ID,
  isUnique: true,
  fields: [
    {
      universalIdentifier: 'ca1acf09-000f-4000-9000-000000000001',
      fieldUniversalIdentifier: DEMANDE_REFERENCE,
    },
  ],
});
