import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  COMPANY_ENCOURS_MENSUELS,
  ENCOURS_CABINET,
  ENCOURS_COLLECTE_BRUTE,
  ENCOURS_COLLECTE_NETTE,
  ENCOURS_FAMILLE,
  ENCOURS_FIN_MOIS,
  ENCOURS_INSPECTEUR,
  ENCOURS_LIBELLE,
  ENCOURS_MOIS,
  ENCOURS_PARTENAIRE_USER,
  ENCOURS_PRODUIT,
  ENCOURS_RACHATS,
  ENCOURS_REGION,
  MEMBER_ENCOURS_INSPECTES,
  MEMBER_ENCOURS_PARTENAIRE,
  PRODUIT_ENCOURS_MENSUELS,
} from 'src/constants/field-ids';
import {
  ENCOURS_MENSUEL_OBJECT_ID,
  PRODUIT_OBJECT_ID,
  REGIONS,
} from 'src/constants/universal-identifiers';

// Table de faits alimentée par le flux mensuel du SI de gestion. C'est la source
// de tous les agrégats de pilotage et le point d'entrée de l'ingestion.
export default defineObject({
  universalIdentifier: ENCOURS_MENSUEL_OBJECT_ID,
  nameSingular: 'encoursMensuel',
  namePlural: 'encoursMensuels',
  labelSingular: 'Encours mensuel',
  labelPlural: 'Encours mensuels',
  description:
    'Photo mensuelle de la collecte et des encours par cabinet et par produit',
  icon: 'IconChartLine',
  isSearchable: false,
  labelIdentifierFieldMetadataUniversalIdentifier: ENCOURS_LIBELLE,
  fields: [
    {
      universalIdentifier: ENCOURS_LIBELLE,
      type: FieldType.TEXT,
      name: 'libelle',
      label: 'Libellé',
      icon: 'IconAbc',
      defaultValue: "''",
    },
    {
      universalIdentifier: ENCOURS_MOIS,
      type: FieldType.DATE,
      name: 'mois',
      label: 'Mois',
      icon: 'IconCalendarMonth',
      isNullable: true,
    },
    {
      universalIdentifier: ENCOURS_CABINET,
      type: FieldType.RELATION,
      name: 'cabinet',
      label: 'Cabinet',
      icon: 'IconBuildingBank',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_ENCOURS_MENSUELS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.CASCADE,
        joinColumnName: 'cabinetId',
      },
    },
    {
      universalIdentifier: ENCOURS_PRODUIT,
      type: FieldType.RELATION,
      name: 'produit',
      label: 'Produit',
      icon: 'IconPackage',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier: PRODUIT_OBJECT_ID,
      relationTargetFieldMetadataUniversalIdentifier: PRODUIT_ENCOURS_MENSUELS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'produitId',
      },
    },
    {
      universalIdentifier: ENCOURS_COLLECTE_BRUTE,
      type: FieldType.CURRENCY,
      name: 'collecteBrute',
      label: 'Collecte brute',
      icon: 'IconTrendingUp',
      isNullable: true,
    },
    {
      universalIdentifier: ENCOURS_RACHATS,
      type: FieldType.CURRENCY,
      name: 'rachats',
      label: 'Rachats',
      icon: 'IconTrendingDown',
      isNullable: true,
    },
    {
      universalIdentifier: ENCOURS_COLLECTE_NETTE,
      type: FieldType.CURRENCY,
      name: 'collecteNette',
      label: 'Collecte nette',
      icon: 'IconArrowsUpDown',
      isNullable: true,
    },
    {
      universalIdentifier: ENCOURS_FIN_MOIS,
      type: FieldType.CURRENCY,
      name: 'encoursFinMois',
      label: 'Encours fin de mois',
      icon: 'IconPigMoney',
      isNullable: true,
    },
    {
      universalIdentifier: ENCOURS_REGION,
      type: FieldType.SELECT,
      name: 'regionCommerciale',
      label: 'Région commerciale',
      icon: 'IconMap',
      isNullable: true,
      options: buildOptions(ENCOURS_REGION, [...REGIONS]),
    },
    {
      universalIdentifier: ENCOURS_FAMILLE,
      type: FieldType.SELECT,
      name: 'familleProduit',
      label: 'Famille de produit',
      icon: 'IconCategory',
      isNullable: true,
      options: buildOptions(ENCOURS_FAMILLE, [
        { value: 'ASSURANCE_VIE', label: 'Assurance vie', color: 'blue' },
        { value: 'PER', label: 'PER', color: 'green' },
        { value: 'CAPITALISATION', label: 'Capitalisation', color: 'purple' },
        { value: 'SCPI', label: 'SCPI', color: 'orange' },
      ]),
    },
    {
      universalIdentifier: ENCOURS_INSPECTEUR,
      type: FieldType.RELATION,
      name: 'inspecteur',
      label: 'Inspecteur',
      icon: 'IconUserStar',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
          .universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: MEMBER_ENCOURS_INSPECTES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'inspecteurId',
      },
    },
    {
      universalIdentifier: ENCOURS_PARTENAIRE_USER,
      type: FieldType.RELATION,
      name: 'partenaireUser',
      label: 'Utilisateur partenaire',
      icon: 'IconUserShield',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
          .universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: MEMBER_ENCOURS_PARTENAIRE,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'partenaireUserId',
      },
    },
  ],
});
