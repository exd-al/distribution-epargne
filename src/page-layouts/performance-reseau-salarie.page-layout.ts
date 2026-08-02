import {
  AggregateOperations,
  PageLayoutTabLayoutMode,
  PageLayoutType,
  definePageLayout,
} from 'twenty-sdk/define';

import {
  OBJECTIF_NIVEAU,
  OBJECTIF_REALISE_MONTANT,
  OBJECTIF_STATUT,
  OBJECTIF_TAUX_ATTEINTE,
} from 'src/constants/field-ids';
import { OBJECTIF_OBJECT_ID } from 'src/constants/universal-identifiers';
import {
  PAGE_LAYOUT_PERFORMANCE,
  PAGE_LAYOUT_TAB_PERFORMANCE,
} from 'src/constants/view-ids';

// Tableau de bord de la performance du réseau salarié, alimenté par les objectifs.
//
// **Tout widget est groupé par niveau, et aucun n'agrège au-dessus.** Un objectif de
// conseiller, celui de son agence et celui de sa région portent la même production: une
// somme tous niveaux confondus la compterait trois fois. La parade habituelle serait un
// filtre de widget, mais un filtre n'est pas résolvable depuis le manifeste en SDK 2.25:
// le serveur refuse d'y traduire un identifiant universel de champ et répond
// « Could not found any field metadata universal identifier while resolving page layout
// widget ». Le détail par agence et par conseiller passe donc par les vues, qui
// acceptent des filtres, et le tableau de bord s'en tient au comparatif entre niveaux.
export default definePageLayout({
  universalIdentifier: PAGE_LAYOUT_PERFORMANCE,
  name: 'Performance du réseau salarié',
  type: PageLayoutType.DASHBOARD,
  tabs: [
    {
      universalIdentifier: PAGE_LAYOUT_TAB_PERFORMANCE,
      title: 'Atteinte',
      position: 0,
      icon: 'IconTargetArrow',
      layoutMode: PageLayoutTabLayoutMode.CANVAS,
      widgets: [
        {
          universalIdentifier: 'ca1acf04-0004-4000-9000-000000000003',
          title: 'Production suivie par niveau',
          type: 'GRAPH',
          objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
          gridPosition: { row: 0, column: 0, rowSpan: 4, columnSpan: 6 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: OBJECTIF_REALISE_MONTANT,
            aggregateOperation: AggregateOperations.SUM,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: OBJECTIF_NIVEAU,
            layout: 'VERTICAL',
            displayLegend: false,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0004-4000-9000-000000000001',
          title: "Taux d'atteinte moyen par niveau",
          type: 'GRAPH',
          objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
          gridPosition: { row: 0, column: 6, rowSpan: 4, columnSpan: 6 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: OBJECTIF_TAUX_ATTEINTE,
            aggregateOperation: AggregateOperations.AVG,
            primaryAxisGroupByFieldMetadataUniversalIdentifier: OBJECTIF_NIVEAU,
            layout: 'VERTICAL',
            displayLegend: false,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0004-4000-9000-000000000004',
          title: 'Répartition des objectifs par statut',
          type: 'GRAPH',
          objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
          gridPosition: { row: 4, column: 0, rowSpan: 4, columnSpan: 6 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OBJECTIF_TAUX_ATTEINTE,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: OBJECTIF_STATUT,
            displayLegend: true,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0004-4000-9000-000000000002',
          title: "Objectifs suivis",
          type: 'GRAPH',
          objectUniversalIdentifier: OBJECTIF_OBJECT_ID,
          gridPosition: { row: 4, column: 6, rowSpan: 2, columnSpan: 6 },
          configuration: {
            configurationType: 'AGGREGATE_CHART',
            aggregateFieldMetadataUniversalIdentifier: OBJECTIF_TAUX_ATTEINTE,
            aggregateOperation: AggregateOperations.COUNT,
            label: 'Objectifs suivis',
          },
        },
      ],
    },
  ],
});
