import { defineIndex } from 'twenty-sdk/define';

import { SOLLICITATION_REFERENCE } from 'src/constants/field-ids';
import {
  INDEX_SOLLICITATION_REFERENCE,
  SOLLICITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

// Même raison que pour la demande: la référence est la clé d'idempotence du dépôt.
export default defineIndex({
  universalIdentifier: INDEX_SOLLICITATION_REFERENCE,
  objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
  isUnique: true,
  fields: [
    {
      universalIdentifier: 'ca1acf09-0010-4000-9000-000000000001',
      fieldUniversalIdentifier: SOLLICITATION_REFERENCE,
    },
  ],
});
