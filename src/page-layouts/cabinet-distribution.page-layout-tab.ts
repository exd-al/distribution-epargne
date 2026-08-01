import {
  PageLayoutTabLayoutMode,
  STANDARD_PAGE_LAYOUT,
  definePageLayoutTab,
} from 'twenty-sdk/define';

import {
  COMPANY_CONTRATS,
  COMPANY_CONVENTIONS,
  COMPANY_ENCOURS_MENSUELS,
  COMPANY_HABILITATIONS,
  COMPANY_PARTICIPATIONS,
  COMPANY_VISITES,
} from 'src/constants/field-ids';

// Onglet ajouté à la fiche cabinet standard. Sans lui, les objets métier rattachés
// au cabinet existent en base et dans leurs vues, mais ne sont visibles nulle part
// depuis la fiche.
// Dans la configuration universelle, `fieldMetadataId` porte l'identifiant universel
// du champ, pas son identifiant en base: c'est la convention du manifeste.
const widget = (index: number, title: string, fieldUniversalIdentifier: string) => ({
  universalIdentifier: `ca1acf08-0001-4000-9000-${index
    .toString()
    .padStart(12, '0')}`,
  title,
  type: 'FIELD',
  gridPosition: { row: index - 1, column: 0, rowSpan: 1, columnSpan: 12 },
  configuration: {
    configurationType: 'FIELD' as const,
    fieldMetadataId: fieldUniversalIdentifier,
    fieldDisplayMode: 'CARD' as const,
  },
});

export default definePageLayoutTab({
  universalIdentifier: 'ca1acf08-0001-4000-8000-000000000000',
  pageLayoutUniversalIdentifier:
    STANDARD_PAGE_LAYOUT.companyRecordPage.universalIdentifier,
  title: 'Distribution',
  position: 15,
  icon: 'IconBuildingBank',
  layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
  widgets: [
    widget(1, 'Contrats', COMPANY_CONTRATS),
    widget(2, 'Encours mensuels', COMPANY_ENCOURS_MENSUELS),
    widget(3, 'Conventions', COMPANY_CONVENTIONS),
    widget(4, 'Habilitations', COMPANY_HABILITATIONS),
    widget(5, 'Visites', COMPANY_VISITES),
    widget(6, "Campagnes d'animation", COMPANY_PARTICIPATIONS),
  ],
});
