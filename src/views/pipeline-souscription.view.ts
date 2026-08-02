import {
  AggregateOperations,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  ViewFilterOperand,
  ViewType,
  defineView,
} from 'twenty-sdk/define';

import {
  buildViewFields,
  buildViewGroups,
} from 'src/constants/build-view-fields';
import {
  OPPORTUNITE_AGENCE,
  OPPORTUNITE_CLIENT,
  OPPORTUNITE_CONSEILLER,
  OPPORTUNITE_ETAPE,
  OPPORTUNITE_REGION,
  OPPORTUNITE_TYPE_PIPELINE,
} from 'src/constants/field-ids';
import { VIEW_PIPELINE_SOUSCRIPTION } from 'src/constants/view-ids';

// Le pipeline commercial du réseau salarié. Il partage l'objet `opportunity` avec le
// réseau CGP: seul `typePipeline` sépare les deux, et le kanban s'appuie sur
// `etapeSouscription` plutôt que sur le champ standard `stage`.
const ETAPES_SOUSCRIPTION = [
  'PROJET',
  'RDV_DECOUVERTE',
  'PROPOSITION',
  'DOSSIER_TRANSMIS',
  'SOUSCRIT',
  'ABANDON',
] as const;

export default defineView({
  universalIdentifier: VIEW_PIPELINE_SOUSCRIPTION,
  name: 'Pipeline de souscription',
  icon: 'IconLayoutKanban',
  objectUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.universalIdentifier,
  type: ViewType.KANBAN,
  position: 1,
  mainGroupByFieldMetadataUniversalIdentifier: OPPORTUNITE_ETAPE,
  // Somme des montants en tête de colonne: c'est la lecture attendue par le responsable
  // d'agence, qui pilote un volume de collecte et non un nombre de dossiers.
  kanbanAggregateOperation: AggregateOperations.SUM,
  kanbanAggregateOperationFieldMetadataUniversalIdentifier:
    STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.fields.amount
      .universalIdentifier,
  filters: [
    {
      // Le groupe `b000` est réservé aux filtres: le groupe `9000` est celui des colonnes
      // du kanban, que `buildViewGroups` numérote.
      universalIdentifier: 'ca1acf01-0015-4000-b000-000000000001',
      fieldMetadataUniversalIdentifier: OPPORTUNITE_TYPE_PIPELINE,
      operand: ViewFilterOperand.IS,
      value: ['RESEAU_SALARIE'],
    },
  ],
  groups: buildViewGroups(VIEW_PIPELINE_SOUSCRIPTION, ETAPES_SOUSCRIPTION),
  fields: buildViewFields(VIEW_PIPELINE_SOUSCRIPTION, [
    {
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.fields.name
          .universalIdentifier,
      size: 240,
    },
    {
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.fields.amount
          .universalIdentifier,
      size: 140,
    },
    {
      fieldMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.opportunity.fields.closeDate
          .universalIdentifier,
    },
    { fieldMetadataUniversalIdentifier: OPPORTUNITE_CLIENT, size: 200 },
    { fieldMetadataUniversalIdentifier: OPPORTUNITE_CONSEILLER, size: 200 },
    { fieldMetadataUniversalIdentifier: OPPORTUNITE_AGENCE, size: 180 },
    { fieldMetadataUniversalIdentifier: OPPORTUNITE_REGION, size: 170 },
  ]),
});
