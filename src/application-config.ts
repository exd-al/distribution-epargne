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
    SEUIL_DECLENCHEMENT_VARIABLE: {
      universalIdentifier: 'ca1ac000-0000-4000-8000-000000000012',
      description:
        "Taux d'atteinte pondéré en dessous duquel aucune part variable n'est due, en pourcentage.",
      type: FieldType.NUMBER,
      value: 80,
      isSecret: false,
    },
    PLAFOND_ATTEINTE_VARIABLE: {
      universalIdentifier: 'ca1ac000-0000-4000-8000-000000000013',
      description:
        "Taux d'atteinte au-delà duquel la part variable cesse de progresser, en pourcentage.",
      type: FieldType.NUMBER,
      value: 150,
      isSecret: false,
    },
    SECRET_FORMULAIRE_PUBLIC: {
      universalIdentifier: 'ca1ac000-0000-4000-8000-000000000014',
      description:
        "Secret partagé exigé en en-tête des routes publiques de dépôt. Une route non authentifiée n'accepte pas de clé d'API: c'est le seul contrôle disponible.",
      type: FieldType.TEXT,
      value: 'a-remplacer-en-production',
      isSecret: true,
    },
    SLA_SOLLICITATION_HEURES: {
      universalIdentifier: 'ca1ac000-0000-4000-8000-000000000015',
      description:
        "Délai de traitement d'une sollicitation, en heures, au-delà duquel elle est marquée hors SLA.",
      type: FieldType.NUMBER,
      value: 48,
      isSecret: false,
    },
  },
});
