import { ViewFilterOperand, ViewType, defineView } from 'twenty-sdk/define';

import {
  buildViewFields,
  buildViewGroups,
} from 'src/constants/build-view-fields';
import {
  COLLABORATEUR_AGENCE,
  COLLABORATEUR_DATE_ENTREE,
  COLLABORATEUR_EMAIL_PRO,
  COLLABORATEUR_FONCTION,
  COLLABORATEUR_MANAGER,
  COLLABORATEUR_MATRICULE,
  COLLABORATEUR_NOM,
  COLLABORATEUR_REGION,
  COLLABORATEUR_STATUT,
} from 'src/constants/field-ids';
import { COLLABORATEUR_OBJECT_ID } from 'src/constants/universal-identifiers';
import { VIEW_COLLABORATEURS } from 'src/constants/view-ids';

// Colonnes du kanban dans l'ordre hiérarchique du réseau: le kanban sert à lire
// l'organigramme, pas à faire progresser un collaborateur d'une colonne à l'autre.
const FONCTIONS_HIERARCHIQUES = [
  'DIRECTEUR_REGIONAL',
  'INSPECTEUR',
  'RESPONSABLE_AGENCE',
  'CONSEILLER_SALARIE',
  'SIEGE',
] as const;

export default defineView({
  universalIdentifier: VIEW_COLLABORATEURS,
  name: 'Collaborateurs',
  icon: 'IconUserCog',
  objectUniversalIdentifier: COLLABORATEUR_OBJECT_ID,
  type: ViewType.KANBAN,
  position: 0,
  mainGroupByFieldMetadataUniversalIdentifier: COLLABORATEUR_FONCTION,
  filters: [
    {
      // Le groupe `b000` est réservé aux filtres: le groupe `9000` est déjà celui des
      // colonnes du kanban, que `buildViewGroups` numérote.
      universalIdentifier: 'ca1acf01-0013-4000-b000-000000000001',
      fieldMetadataUniversalIdentifier: COLLABORATEUR_STATUT,
      operand: ViewFilterOperand.IS,
      value: ['ACTIF'],
    },
  ],
  groups: buildViewGroups(VIEW_COLLABORATEURS, FONCTIONS_HIERARCHIQUES),
  fields: buildViewFields(VIEW_COLLABORATEURS, [
    { fieldMetadataUniversalIdentifier: COLLABORATEUR_NOM, size: 220 },
    { fieldMetadataUniversalIdentifier: COLLABORATEUR_MATRICULE, size: 130 },
    { fieldMetadataUniversalIdentifier: COLLABORATEUR_AGENCE, size: 200 },
    { fieldMetadataUniversalIdentifier: COLLABORATEUR_REGION, size: 170 },
    { fieldMetadataUniversalIdentifier: COLLABORATEUR_MANAGER, size: 200 },
    { fieldMetadataUniversalIdentifier: COLLABORATEUR_EMAIL_PRO, size: 220 },
    { fieldMetadataUniversalIdentifier: COLLABORATEUR_DATE_ENTREE },
  ]),
});
