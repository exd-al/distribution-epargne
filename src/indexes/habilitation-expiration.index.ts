import { defineIndex } from 'twenty-sdk/define';

import { HABILITATION_DATE_EXPIRATION } from 'src/constants/field-ids';
import {
  HABILITATION_OBJECT_ID,
  INDEX_HABILITATION_EXPIRATION,
} from 'src/constants/universal-identifiers';

// La vue des échéances et le cron de conformité trient tous deux sur cette date.
export default defineIndex({
  universalIdentifier: INDEX_HABILITATION_EXPIRATION,
  objectUniversalIdentifier: HABILITATION_OBJECT_ID,
  fields: [
    {
      universalIdentifier: 'ca1acf09-0002-4000-9000-000000000001',
      fieldUniversalIdentifier: HABILITATION_DATE_EXPIRATION,
    },
  ],
});
