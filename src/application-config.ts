import { FieldType, defineApplication } from 'twenty-sdk/define';

import {
  APP_DESCRIPTION,
  APP_DISPLAY_NAME,
  APPLICATION_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineApplication({
  universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
  displayName: APP_DISPLAY_NAME,
  description: APP_DESCRIPTION,
  applicationVariables: {
    SEUIL_DORMANCE_JOURS: {
      universalIdentifier: 'ca1ac000-0000-4000-8000-000000000010',
      description:
        "Nombre de jours sans contact au-delà duquel un cabinet bascule en statut Dormant.",
      type: FieldType.NUMBER,
      value: 90,
      isSecret: false,
    },
    PREAVIS_CONFORMITE_JOURS: {
      universalIdentifier: 'ca1ac000-0000-4000-8000-000000000011',
      description:
        "Nombre de jours avant expiration d'une habilitation à partir duquel une alerte de conformité est créée.",
      type: FieldType.NUMBER,
      value: 60,
      isSecret: false,
    },
  },
});
