import {
  AggregateOperations,
  PageLayoutTabLayoutMode,
  PageLayoutType,
  definePageLayout,
} from 'twenty-sdk/define';

import {
  DEMANDE_REFERENCE,
  DEMANDE_REGION,
  DEMANDE_STATUT,
  DEMANDE_TYPE,
  SOLLICITATION_HORS_SLA,
  SOLLICITATION_PRIORITE,
  SOLLICITATION_REFERENCE,
  SOLLICITATION_STATUT,
  SOLLICITATION_TYPE,
} from 'src/constants/field-ids';
import {
  DEMANDE_OBJECT_ID,
  SOLLICITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';
import {
  PAGE_LAYOUT_PILOTAGE_CGP,
  PAGE_LAYOUT_TAB_DEMANDES,
  PAGE_LAYOUT_TAB_SOLLICITATIONS,
} from 'src/constants/view-ids';

// Pilotage du self-service: où en sont les entrées en relation, et la relation courante
// tient-elle ses délais.
//
// **Aucun widget n'est filtré, tous sont groupés.** Un filtre de widget n'est pas
// résolvable depuis un manifeste en SDK 2.25: le serveur refuse d'y traduire un identifiant
// universel de champ et répond « Could not found any field metadata universal identifier
// while resolving page layout widget ». Le hors-SLA, qui appellerait naturellement un
// filtre, est donc obtenu en groupant sur le booléen que le cron matérialise. Le détail
// filtré vit dans les vues, qui acceptent des filtres.
export default definePageLayout({
  universalIdentifier: PAGE_LAYOUT_PILOTAGE_CGP,
  name: 'Pilotage du self-service CGP',
  type: PageLayoutType.DASHBOARD,
  tabs: [
    {
      universalIdentifier: PAGE_LAYOUT_TAB_DEMANDES,
      title: 'Demandes',
      position: 0,
      icon: 'IconFileImport',
      layoutMode: PageLayoutTabLayoutMode.CANVAS,
      widgets: [
        {
          universalIdentifier: 'ca1acf04-0005-4000-9000-000000000001',
          title: 'Demandes reçues',
          type: 'GRAPH',
          objectUniversalIdentifier: DEMANDE_OBJECT_ID,
          gridPosition: { row: 0, column: 0, rowSpan: 2, columnSpan: 4 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: DEMANDE_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Demandes reçues',
          },
        },
        {
          universalIdentifier: 'ca1acf04-0005-4000-9000-000000000002',
          title: 'Demandes par statut',
          type: 'GRAPH',
          objectUniversalIdentifier: DEMANDE_OBJECT_ID,
          gridPosition: { row: 0, column: 4, rowSpan: 4, columnSpan: 8 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: DEMANDE_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: DEMANDE_STATUT,
            layout: 'VERTICAL',
            displayLegend: false,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0005-4000-9000-000000000003',
          title: 'Répartition par type de demande',
          type: 'GRAPH',
          objectUniversalIdentifier: DEMANDE_OBJECT_ID,
          gridPosition: { row: 4, column: 0, rowSpan: 4, columnSpan: 6 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: DEMANDE_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: DEMANDE_TYPE,
            displayLegend: true,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0005-4000-9000-000000000004',
          title: 'Demandes par région',
          type: 'GRAPH',
          objectUniversalIdentifier: DEMANDE_OBJECT_ID,
          gridPosition: { row: 4, column: 6, rowSpan: 4, columnSpan: 6 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: DEMANDE_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: DEMANDE_REGION,
            layout: 'VERTICAL',
            displayLegend: false,
          },
        },
      ],
    },
    {
      universalIdentifier: PAGE_LAYOUT_TAB_SOLLICITATIONS,
      title: 'Sollicitations',
      position: 1,
      icon: 'IconMessageQuestion',
      layoutMode: PageLayoutTabLayoutMode.CANVAS,
      widgets: [
        {
          universalIdentifier: 'ca1acf04-0005-4000-9000-000000000005',
          title: 'Sollicitations suivies',
          type: 'GRAPH',
          objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
          gridPosition: { row: 0, column: 0, rowSpan: 2, columnSpan: 4 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: SOLLICITATION_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Sollicitations suivies',
          },
        },
        {
          universalIdentifier: 'ca1acf04-0005-4000-9000-000000000006',
          title: 'Sollicitations par statut',
          type: 'GRAPH',
          objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
          gridPosition: { row: 0, column: 4, rowSpan: 4, columnSpan: 8 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: SOLLICITATION_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier:
              SOLLICITATION_STATUT,
            layout: 'VERTICAL',
            displayLegend: false,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0005-4000-9000-000000000007',
          title: 'Respect du SLA',
          type: 'GRAPH',
          objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
          gridPosition: { row: 4, column: 0, rowSpan: 4, columnSpan: 6 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: SOLLICITATION_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: SOLLICITATION_HORS_SLA,
            displayLegend: true,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0005-4000-9000-000000000008',
          title: 'Sollicitations par type et priorité',
          type: 'GRAPH',
          objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
          gridPosition: { row: 4, column: 6, rowSpan: 4, columnSpan: 6 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: SOLLICITATION_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            primaryAxisGroupByFieldMetadataUniversalIdentifier:
              SOLLICITATION_TYPE,
            secondaryAxisGroupByFieldMetadataUniversalIdentifier:
              SOLLICITATION_PRIORITE,
            layout: 'VERTICAL',
            displayLegend: true,
          },
        },
      ],
    },
  ],
});
