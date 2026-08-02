import {
  AggregateOperations,
  ObjectRecordGroupByDateGranularity,
  PageLayoutTabLayoutMode,
  PageLayoutType,
  definePageLayout,
} from 'twenty-sdk/define';

import {
  ENCOURS_CANAL,
  ENCOURS_COLLECTE_BRUTE,
  ENCOURS_COLLECTE_NETTE,
  ENCOURS_FAMILLE,
  ENCOURS_MOIS,
  ENCOURS_RACHATS,
  ENCOURS_REGION,
} from 'src/constants/field-ids';
import { ENCOURS_MENSUEL_OBJECT_ID } from 'src/constants/universal-identifiers';
import {
  PAGE_LAYOUT_PILOTAGE,
  PAGE_LAYOUT_TAB_PILOTAGE,
} from 'src/constants/view-ids';

// Tableau de bord de la direction commerciale. Toutes les mesures viennent de
// l'objet Encours mensuel, alimenté par le flux du SI de gestion.
export default definePageLayout({
  universalIdentifier: PAGE_LAYOUT_PILOTAGE,
  name: 'Pilotage de la distribution',
  // DASHBOARD: c'est le seul type qui respecte la grille 12 colonnes des widgets.
  // Le seed crée l'enregistrement Dashboard qui pointe sur cette mise en page.
  type: PageLayoutType.DASHBOARD,
  tabs: [
    {
      universalIdentifier: PAGE_LAYOUT_TAB_PILOTAGE,
      title: 'Collecte',
      position: 0,
      icon: 'IconChartBar',
      layoutMode: PageLayoutTabLayoutMode.CANVAS,
      widgets: [
        {
          universalIdentifier: 'ca1acf04-0001-4000-9000-000000000001',
          title: 'Collecte brute',
          type: 'GRAPH',
          objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
          gridPosition: { row: 0, column: 0, rowSpan: 2, columnSpan: 4 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: ENCOURS_COLLECTE_BRUTE,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Collecte brute',
          },
        },
        {
          universalIdentifier: 'ca1acf04-0001-4000-9000-000000000002',
          title: 'Rachats',
          type: 'GRAPH',
          objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
          gridPosition: { row: 0, column: 4, rowSpan: 2, columnSpan: 4 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: ENCOURS_RACHATS,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Rachats',
          },
        },
        {
          universalIdentifier: 'ca1acf04-0001-4000-9000-000000000003',
          title: 'Collecte nette',
          type: 'GRAPH',
          objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
          gridPosition: { row: 0, column: 8, rowSpan: 2, columnSpan: 4 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: ENCOURS_COLLECTE_NETTE,
            aggregateOperation: AggregateOperations.SUM,
            label: 'Collecte nette',
          },
        },
        {
          universalIdentifier: 'ca1acf04-0001-4000-9000-000000000004',
          title: 'Collecte nette par mois',
          type: 'GRAPH',
          objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
          gridPosition: { row: 2, column: 0, rowSpan: 4, columnSpan: 12 },
          configuration: {
            configurationType: 'LINE_CHART',
            aggregateFieldMetadataUniversalIdentifier: ENCOURS_COLLECTE_NETTE,
            aggregateOperation: AggregateOperations.SUM,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: ENCOURS_MOIS,
            primaryAxisDateGranularity:
              ObjectRecordGroupByDateGranularity.MONTH,
            displayLegend: false,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0001-4000-9000-000000000005',
          title: 'Collecte nette par région',
          type: 'GRAPH',
          objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
          gridPosition: { row: 6, column: 0, rowSpan: 4, columnSpan: 6 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: ENCOURS_COLLECTE_NETTE,
            aggregateOperation: AggregateOperations.SUM,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: ENCOURS_REGION,
            layout: 'VERTICAL',
            displayLegend: false,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0001-4000-9000-000000000006',
          title: 'Répartition par famille de produit',
          type: 'GRAPH',
          objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
          gridPosition: { row: 6, column: 6, rowSpan: 4, columnSpan: 6 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: ENCOURS_COLLECTE_NETTE,
            aggregateOperation: AggregateOperations.SUM,
            groupByFieldMetadataUniversalIdentifier: ENCOURS_FAMILLE,
            displayLegend: true,
          },
        },
        {
          // Les deux réseaux côte à côte. Possible sans refonte du tableau de bord parce
          // que l'encours mensuel reste la table de faits unique des deux canaux.
          universalIdentifier: 'ca1acf04-0001-4000-9000-000000000007',
          title: 'Collecte nette par canal de distribution',
          type: 'GRAPH',
          objectUniversalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
          gridPosition: { row: 10, column: 0, rowSpan: 4, columnSpan: 12 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: ENCOURS_COLLECTE_NETTE,
            aggregateOperation: AggregateOperations.SUM,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: ENCOURS_CANAL,
            layout: 'VERTICAL',
            displayLegend: false,
          },
        },
      ],
    },
  ],
});
