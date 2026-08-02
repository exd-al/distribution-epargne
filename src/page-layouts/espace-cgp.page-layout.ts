import {
  AggregateOperations,
  PageLayoutTabLayoutMode,
  PageLayoutType,
  definePageLayout,
} from 'twenty-sdk/define';

import {
  DEMANDE_REFERENCE,
  DEMANDE_STATUT,
  RETROCESSION_MONTANT_NET,
  RETROCESSION_STATUT,
  SOLLICITATION_REFERENCE,
  SOLLICITATION_STATUT,
} from 'src/constants/field-ids';
import {
  DEMANDE_OBJECT_ID,
  RETROCESSION_OBJECT_ID,
  SOLLICITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';
import {
  FC_ESPACE_CGP,
  PAGE_LAYOUT_ESPACE_CGP,
  PAGE_LAYOUT_TAB_ESPACE_CGP,
} from 'src/constants/view-ids';

// Page autonome de l'espace CGP: la synthèse du cabinet connecté, puis ses compteurs.
//
// Deux limites du manifeste en SDK 2.25 se voient ici:
//
//   - **un widget ne peut pas pointer une vue.** Le `viewId` d'un widget RECORD_TABLE est
//     un identifiant de base, pas un identifiant universel, et le manifeste n'en connaît
//     aucun. Les vues « Mes demandes », « Mes sollicitations » et « Mes rétrocessions »
//     sont donc atteintes par le dossier de navigation Espace CGP, et la page porte les
//     mêmes populations sous forme de compteurs groupés;
//   - **un widget ne peut pas être filtré**: tout ce qui est ici est groupé. Le
//     cloisonnement par ligne fait le reste, et il le fait mieux qu'un filtre: un partenaire
//     ne compte que ses propres enregistrements sans qu'aucun filtre ne le dise.
export default definePageLayout({
  universalIdentifier: PAGE_LAYOUT_ESPACE_CGP,
  name: 'Mon espace CGP',
  type: PageLayoutType.STANDALONE_PAGE,
  tabs: [
    {
      universalIdentifier: PAGE_LAYOUT_TAB_ESPACE_CGP,
      title: 'Mon espace',
      position: 0,
      icon: 'IconBriefcase',
      layoutMode: PageLayoutTabLayoutMode.CANVAS,
      widgets: [
        {
          universalIdentifier: 'ca1acf04-0006-4000-9000-000000000001',
          title: 'Ma synthèse',
          type: 'FRONT_COMPONENT',
          gridPosition: { row: 0, column: 0, rowSpan: 5, columnSpan: 12 },
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier: FC_ESPACE_CGP,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0006-4000-9000-000000000002',
          title: 'Mes demandes par statut',
          type: 'GRAPH',
          objectUniversalIdentifier: DEMANDE_OBJECT_ID,
          gridPosition: { row: 5, column: 0, rowSpan: 4, columnSpan: 4 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: DEMANDE_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: DEMANDE_STATUT,
            displayLegend: true,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0006-4000-9000-000000000003',
          title: 'Mes sollicitations par statut',
          type: 'GRAPH',
          objectUniversalIdentifier: SOLLICITATION_OBJECT_ID,
          gridPosition: { row: 5, column: 4, rowSpan: 4, columnSpan: 4 },
          configuration: {
            configurationType: 'PIE_CHART',
            aggregateFieldMetadataUniversalIdentifier: SOLLICITATION_REFERENCE,
            aggregateOperation: AggregateOperations.COUNT,
            groupByFieldMetadataUniversalIdentifier: SOLLICITATION_STATUT,
            displayLegend: true,
          },
        },
        {
          universalIdentifier: 'ca1acf04-0006-4000-9000-000000000004',
          title: 'Mes rétrocessions par statut de règlement',
          type: 'GRAPH',
          objectUniversalIdentifier: RETROCESSION_OBJECT_ID,
          gridPosition: { row: 5, column: 8, rowSpan: 4, columnSpan: 4 },
          configuration: {
            configurationType: 'BAR_CHART',
            aggregateFieldMetadataUniversalIdentifier: RETROCESSION_MONTANT_NET,
            aggregateOperation: AggregateOperations.SUM,
            primaryAxisGroupByFieldMetadataUniversalIdentifier:
              RETROCESSION_STATUT,
            layout: 'VERTICAL',
            displayLegend: false,
          },
        },
      ],
    },
  ],
});
