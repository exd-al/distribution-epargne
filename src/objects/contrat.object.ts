import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  COMPANY_CONTRATS,
  CONTRAT_CABINET,
  CONTRAT_CONSEILLER,
  CONTRAT_DATE_EFFET,
  CONTRAT_ENCOURS,
  CONTRAT_MODE_GESTION,
  CONTRAT_NUMERO,
  CONTRAT_PART_UC,
  CONTRAT_PRIME_INITIALE,
  CONTRAT_PRODUIT,
  CONTRAT_INSPECTEUR,
  CONTRAT_PARTENAIRE_USER,
  CONTRAT_STATUT,
  MEMBER_CONTRATS_INSPECTES,
  MEMBER_CONTRATS_PARTENAIRE,
  PERSON_CONTRATS,
  PRODUIT_CONTRATS,
} from 'src/constants/field-ids';
import {
  CONTRAT_OBJECT_ID,
  PRODUIT_OBJECT_ID,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: CONTRAT_OBJECT_ID,
  nameSingular: 'contrat',
  namePlural: 'contrats',
  labelSingular: 'Contrat',
  labelPlural: 'Contrats',
  description: 'Contrat souscrit par un client via un cabinet distributeur',
  icon: 'IconFileDescription',
  labelIdentifierFieldMetadataUniversalIdentifier: CONTRAT_NUMERO,
  fields: [
    {
      universalIdentifier: CONTRAT_NUMERO,
      type: FieldType.TEXT,
      name: 'numeroContrat',
      label: 'Numéro de contrat',
      icon: 'IconHash',
      defaultValue: "''",
    },
    {
      universalIdentifier: CONTRAT_CABINET,
      type: FieldType.RELATION,
      name: 'cabinet',
      label: 'Cabinet apporteur',
      icon: 'IconBuildingBank',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_CONTRATS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'cabinetId',
      },
    },
    {
      universalIdentifier: CONTRAT_CONSEILLER,
      type: FieldType.RELATION,
      name: 'conseiller',
      label: 'Conseiller',
      icon: 'IconUser',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: PERSON_CONTRATS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'conseillerId',
      },
    },
    {
      universalIdentifier: CONTRAT_PRODUIT,
      type: FieldType.RELATION,
      name: 'produit',
      label: 'Produit',
      icon: 'IconPackage',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier: PRODUIT_OBJECT_ID,
      relationTargetFieldMetadataUniversalIdentifier: PRODUIT_CONTRATS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'produitId',
      },
    },
    {
      universalIdentifier: CONTRAT_DATE_EFFET,
      type: FieldType.DATE,
      name: 'dateEffet',
      label: "Date d'effet",
      icon: 'IconCalendarPlus',
      isNullable: true,
    },
    {
      universalIdentifier: CONTRAT_PRIME_INITIALE,
      type: FieldType.CURRENCY,
      name: 'primeInitiale',
      label: 'Prime initiale',
      icon: 'IconCoins',
      isNullable: true,
    },
    {
      universalIdentifier: CONTRAT_ENCOURS,
      type: FieldType.CURRENCY,
      name: 'encours',
      label: 'Encours',
      icon: 'IconPigMoney',
      isNullable: true,
    },
    {
      universalIdentifier: CONTRAT_PART_UC,
      type: FieldType.NUMBER,
      name: 'partUC',
      label: "Part d'unités de compte",
      icon: 'IconChartPie',
      isNullable: true,
      universalSettings: { decimals: 1, type: 'percentage' },
    },
    {
      universalIdentifier: CONTRAT_MODE_GESTION,
      type: FieldType.SELECT,
      name: 'modeGestion',
      label: 'Mode de gestion',
      icon: 'IconAdjustments',
      isNullable: true,
      options: buildOptions(CONTRAT_MODE_GESTION, [
        { value: 'LIBRE', label: 'Gestion libre', color: 'blue' },
        { value: 'PILOTEE', label: 'Gestion pilotée', color: 'purple' },
        { value: 'HORIZON', label: 'Gestion à horizon', color: 'green' },
      ]),
    },
    {
      universalIdentifier: CONTRAT_STATUT,
      type: FieldType.SELECT,
      name: 'statut',
      label: 'Statut',
      icon: 'IconProgressCheck',
      defaultValue: "'EN_SOUSCRIPTION'",
      options: buildOptions(CONTRAT_STATUT, [
        { value: 'EN_SOUSCRIPTION', label: 'En souscription', color: 'yellow' },
        { value: 'ACTIF', label: 'Actif', color: 'green' },
        { value: 'RACHETE', label: 'Racheté', color: 'orange' },
        { value: 'RESILIE', label: 'Résilié', color: 'red' },
      ]),
    },
    {
      universalIdentifier: CONTRAT_INSPECTEUR,
      type: FieldType.RELATION,
      name: 'inspecteur',
      label: 'Inspecteur',
      icon: 'IconUserStar',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
          .universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier:
        MEMBER_CONTRATS_INSPECTES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'inspecteurId',
      },
    },
    {
      universalIdentifier: CONTRAT_PARTENAIRE_USER,
      type: FieldType.RELATION,
      name: 'partenaireUser',
      label: 'Utilisateur partenaire',
      icon: 'IconUserShield',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
          .universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier:
        MEMBER_CONTRATS_PARTENAIRE,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'partenaireUserId',
      },
    },
  ],
});
