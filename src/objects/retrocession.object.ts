import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  COMPANY_RETROCESSIONS,
  MEMBER_RETROCESSIONS_INSPECTEES,
  MEMBER_RETROCESSIONS_PARTENAIRE,
  PRODUIT_RETROCESSIONS,
  RETROCESSION_ASSIETTE,
  RETROCESSION_CABINET,
  RETROCESSION_DATE_PAIEMENT,
  RETROCESSION_INSPECTEUR,
  RETROCESSION_LIBELLE,
  RETROCESSION_MOIS,
  RETROCESSION_MONTANT_BRUT,
  RETROCESSION_MONTANT_NET,
  RETROCESSION_PARTENAIRE_USER,
  RETROCESSION_PRODUIT,
  RETROCESSION_REFERENCE_REGLEMENT,
  RETROCESSION_REGION,
  RETROCESSION_STATUT,
  RETROCESSION_TAUX,
} from 'src/constants/field-ids';
import {
  PRODUIT_OBJECT_ID,
  REGIONS,
  RETROCESSION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

// Table de faits mensuelle des commissions, symétrique d'`encoursMensuel`: une ligne par
// cabinet, mois et produit, alimentée par le flux du SI.
//
// La région et les deux pivots nominatifs sont dénormalisés depuis le cabinet: un prédicat
// de cloisonnement ne traverse pas la relation `cabinet`.
export default defineObject({
  universalIdentifier: RETROCESSION_OBJECT_ID,
  nameSingular: 'retrocession',
  namePlural: 'retrocessions',
  labelSingular: 'Rétrocession',
  labelPlural: 'Rétrocessions',
  description:
    'Commission mensuelle due à un cabinet distributeur, par produit et par mois',
  icon: 'IconCoins',
  labelIdentifierFieldMetadataUniversalIdentifier: RETROCESSION_LIBELLE,
  fields: [
    {
      universalIdentifier: RETROCESSION_LIBELLE,
      type: FieldType.TEXT,
      name: 'libelle',
      label: 'Libellé',
      icon: 'IconAbc',
      defaultValue: "''",
    },
    {
      universalIdentifier: RETROCESSION_MOIS,
      type: FieldType.DATE,
      name: 'mois',
      label: 'Mois',
      icon: 'IconCalendarMonth',
      isNullable: true,
    },
    {
      universalIdentifier: RETROCESSION_ASSIETTE,
      type: FieldType.CURRENCY,
      name: 'assiette',
      label: 'Assiette',
      icon: 'IconPigMoney',
      isNullable: true,
    },
    {
      universalIdentifier: RETROCESSION_TAUX,
      type: FieldType.NUMBER,
      name: 'tauxApplique',
      label: 'Taux appliqué',
      icon: 'IconPercentage',
      isNullable: true,
      universalSettings: { decimals: 2, type: 'percentage' },
    },
    {
      universalIdentifier: RETROCESSION_MONTANT_BRUT,
      type: FieldType.CURRENCY,
      name: 'montantBrut',
      label: 'Montant brut',
      icon: 'IconCoin',
      isNullable: true,
    },
    {
      universalIdentifier: RETROCESSION_MONTANT_NET,
      type: FieldType.CURRENCY,
      name: 'montantNet',
      label: 'Montant net',
      icon: 'IconCoin',
      isNullable: true,
    },
    {
      universalIdentifier: RETROCESSION_STATUT,
      type: FieldType.SELECT,
      name: 'statutPaiement',
      label: 'Statut du paiement',
      icon: 'IconProgressCheck',
      defaultValue: "'A_PAYER'",
      options: buildOptions(RETROCESSION_STATUT, [
        { value: 'A_PAYER', label: 'À payer', color: 'yellow' },
        { value: 'PAYEE', label: 'Payée', color: 'green' },
        { value: 'SUSPENDUE', label: 'Suspendue', color: 'orange' },
      ]),
    },
    {
      universalIdentifier: RETROCESSION_DATE_PAIEMENT,
      type: FieldType.DATE,
      name: 'datePaiement',
      label: 'Date de paiement',
      icon: 'IconCalendarCheck',
      isNullable: true,
    },
    {
      universalIdentifier: RETROCESSION_REFERENCE_REGLEMENT,
      type: FieldType.TEXT,
      name: 'referenceReglement',
      label: 'Référence de règlement',
      icon: 'IconHash',
      isNullable: true,
    },
    {
      universalIdentifier: RETROCESSION_REGION,
      type: FieldType.SELECT,
      name: 'regionCommerciale',
      label: 'Région commerciale',
      icon: 'IconMap',
      isNullable: true,
      options: buildOptions(RETROCESSION_REGION, [...REGIONS]),
    },
    {
      universalIdentifier: RETROCESSION_CABINET,
      type: FieldType.RELATION,
      name: 'cabinet',
      label: 'Cabinet',
      icon: 'IconBuildingBank',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_RETROCESSIONS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.CASCADE,
        joinColumnName: 'cabinetId',
      },
    },
    {
      universalIdentifier: RETROCESSION_PRODUIT,
      type: FieldType.RELATION,
      name: 'produit',
      label: 'Produit',
      icon: 'IconPackage',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier: PRODUIT_OBJECT_ID,
      relationTargetFieldMetadataUniversalIdentifier: PRODUIT_RETROCESSIONS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'produitId',
      },
    },
    {
      universalIdentifier: RETROCESSION_PARTENAIRE_USER,
      type: FieldType.RELATION,
      name: 'partenaireUser',
      label: 'Utilisateur partenaire',
      icon: 'IconUserShield',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier:
        MEMBER_RETROCESSIONS_PARTENAIRE,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'partenaireUserId',
      },
    },
    {
      universalIdentifier: RETROCESSION_INSPECTEUR,
      type: FieldType.RELATION,
      name: 'inspecteur',
      label: 'Inspecteur',
      icon: 'IconUserStar',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier:
        MEMBER_RETROCESSIONS_INSPECTEES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'inspecteurId',
      },
    },
  ],
});
