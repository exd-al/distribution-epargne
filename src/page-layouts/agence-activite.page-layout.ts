import {
  PageLayoutTabLayoutMode,
  PageLayoutType,
  definePageLayout,
} from 'twenty-sdk/define';

import {
  AGENCE_CLIENTS,
  AGENCE_COLLABORATEURS,
  AGENCE_CONTRATS,
  AGENCE_ENCOURS_MENSUELS,
} from 'src/constants/field-ids';
import { AGENCE_OBJECT_ID } from 'src/constants/universal-identifiers';
import { PAGE_LAYOUT_TAB_AGENCE } from 'src/constants/view-ids';

// L'onglet Activité donne au responsable d'agence son équipe, son portefeuille et sa
// production sur un seul écran.
//
// Mise en page complète et non simple onglet, pour la même raison que la fiche client:
// un objet d'application n'a pas de mise en page de fiche côté serveur, et celle qu'on
// déclare remplace entièrement la mise en page par défaut du client. Les cinq onglets
// standard sont donc reproduits à l'identique. Identifiants dérivés de l'emplacement
// réservé `ca1acf04-0003`, seul celui de l'onglet Activité était alloué.
const PREFIXE = 'ca1acf04-0003-4000';

const onglet = (index: number) => `${PREFIXE}-8000-${index
  .toString()
  .padStart(12, '0')}`;

const widget = (index: number) => `${PREFIXE}-9000-${index
  .toString()
  .padStart(12, '0')}`;

// Dans la configuration universelle, `fieldMetadataId` porte l'identifiant universel du
// champ, pas son identifiant en base: c'est la convention du manifeste.
const widgetRelation = (
  index: number,
  title: string,
  fieldUniversalIdentifier: string,
) => ({
  universalIdentifier: widget(index),
  title,
  type: 'FIELD',
  gridPosition: { row: index - 1, column: 0, rowSpan: 1, columnSpan: 12 },
  configuration: {
    configurationType: 'FIELD' as const,
    fieldMetadataId: fieldUniversalIdentifier,
    fieldDisplayMode: 'CARD' as const,
  },
});

export default definePageLayout({
  universalIdentifier: `${PREFIXE}-8000-000000000000`,
  name: 'Fiche agence',
  type: PageLayoutType.RECORD_PAGE,
  objectUniversalIdentifier: AGENCE_OBJECT_ID,
  tabs: [
    {
      universalIdentifier: onglet(2),
      title: 'Accueil',
      position: 10,
      icon: 'IconHome',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        {
          universalIdentifier: widget(10),
          title: 'Champs',
          type: 'FIELDS',
          gridPosition: { row: 0, column: 0, rowSpan: 12, columnSpan: 12 },
          configuration: {
            configurationType: 'FIELDS',
            newFieldDefaultVisibility: true,
          },
        },
      ],
    },
    {
      universalIdentifier: PAGE_LAYOUT_TAB_AGENCE,
      title: 'Activité',
      position: 15,
      icon: 'IconChartBar',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        widgetRelation(1, 'Collaborateurs', AGENCE_COLLABORATEURS),
        widgetRelation(2, 'Clients', AGENCE_CLIENTS),
        widgetRelation(3, 'Contrats', AGENCE_CONTRATS),
        widgetRelation(4, 'Encours mensuels', AGENCE_ENCOURS_MENSUELS),
      ],
    },
    {
      universalIdentifier: onglet(3),
      title: "Fil d'activité",
      position: 20,
      icon: 'IconTimelineEvent',
      layoutMode: PageLayoutTabLayoutMode.CANVAS,
      widgets: [
        {
          universalIdentifier: widget(11),
          title: "Fil d'activité",
          type: 'TIMELINE',
          gridPosition: { row: 0, column: 0, rowSpan: 6, columnSpan: 12 },
          configuration: { configurationType: 'TIMELINE' },
        },
      ],
    },
    {
      universalIdentifier: onglet(4),
      title: 'Tâches',
      position: 30,
      icon: 'IconCheckbox',
      layoutMode: PageLayoutTabLayoutMode.CANVAS,
      widgets: [
        {
          universalIdentifier: widget(12),
          title: 'Tâches',
          type: 'TASKS',
          gridPosition: { row: 0, column: 0, rowSpan: 6, columnSpan: 12 },
          configuration: { configurationType: 'TASKS' },
        },
      ],
    },
    {
      universalIdentifier: onglet(5),
      title: 'Notes',
      position: 40,
      icon: 'IconNotes',
      layoutMode: PageLayoutTabLayoutMode.CANVAS,
      widgets: [
        {
          universalIdentifier: widget(13),
          title: 'Notes',
          type: 'NOTES',
          gridPosition: { row: 0, column: 0, rowSpan: 6, columnSpan: 12 },
          configuration: { configurationType: 'NOTES' },
        },
      ],
    },
    {
      universalIdentifier: onglet(6),
      title: 'Fichiers',
      position: 50,
      icon: 'IconPaperclip',
      layoutMode: PageLayoutTabLayoutMode.CANVAS,
      widgets: [
        {
          universalIdentifier: widget(14),
          title: 'Fichiers',
          type: 'FILES',
          gridPosition: { row: 0, column: 0, rowSpan: 6, columnSpan: 12 },
          configuration: { configurationType: 'FILES' },
        },
      ],
    },
  ],
});
