import {
  PageLayoutTabLayoutMode,
  PageLayoutType,
  definePageLayout,
} from 'twenty-sdk/define';

import {
  CLIENT_CONTRATS,
  CLIENT_ENTRETIENS,
  CLIENT_OPPORTUNITES,
} from 'src/constants/field-ids';
import { CLIENT_FINAL_OBJECT_ID } from 'src/constants/universal-identifiers';
import { PAGE_LAYOUT_TAB_CLIENT } from 'src/constants/view-ids';

// L'onglet Parcours donne au conseiller, avant un rendez-vous, l'historique complet de la
// relation en une fois: entretiens, contrats, opportunités.
//
// Il fallait pour cela livrer une mise en page complète et non un simple onglet: un objet
// créé par une application n'a aucune mise en page de fiche côté serveur, la fiche est
// rendue par une mise en page par défaut du client. Attacher un onglet à un identifiant
// inexistant échoue (`PAGE_LAYOUT_NOT_FOUND`), et déclarer une mise en page ne portant que
// l'onglet Parcours ferait disparaître les onglets standard, puisque la mise en page du
// serveur remplace entièrement celle du client. Les cinq onglets standard sont donc
// reproduits à l'identique, positions comprises.
//
// Seul l'identifiant de l'onglet Parcours était alloué. Les autres sont dérivés de son
// emplacement réservé `ca1acf04-0002`: `...8000-0000000000NN` pour les onglets,
// `...9000-0000000000NN` pour les widgets.
const PREFIXE = 'ca1acf04-0002-4000';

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
  name: 'Fiche client',
  type: PageLayoutType.RECORD_PAGE,
  objectUniversalIdentifier: CLIENT_FINAL_OBJECT_ID,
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
      universalIdentifier: PAGE_LAYOUT_TAB_CLIENT,
      title: 'Parcours',
      position: 15,
      icon: 'IconRoute',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        widgetRelation(1, 'Entretiens', CLIENT_ENTRETIENS),
        widgetRelation(2, 'Contrats', CLIENT_CONTRATS),
        widgetRelation(3, 'Opportunités', CLIENT_OPPORTUNITES),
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
