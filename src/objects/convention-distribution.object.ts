import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  COMPANY_CONVENTIONS,
  CONVENTION_CABINET,
  CONVENTION_DATE_ECHEANCE,
  CONVENTION_DATE_SIGNATURE,
  CONVENTION_GAMMES,
  CONVENTION_REFERENCE,
  CONVENTION_STATUT,
  CONVENTION_TAUX_RETROCESSION,
  CONVENTION_PARTENAIRE_USER,
  MEMBER_CONVENTIONS_PARTENAIRE,
} from 'src/constants/field-ids';
import { CONVENTION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: CONVENTION_OBJECT_ID,
  nameSingular: 'conventionDistribution',
  namePlural: 'conventionsDistribution',
  labelSingular: 'Convention de distribution',
  labelPlural: 'Conventions de distribution',
  description:
    'Contrat cadre liant le cabinet distributeur à la compagnie: gammes autorisées, rétrocession, échéance',
  icon: 'IconFileCertificate',
  labelIdentifierFieldMetadataUniversalIdentifier: CONVENTION_REFERENCE,
  fields: [
    {
      universalIdentifier: CONVENTION_REFERENCE,
      type: FieldType.TEXT,
      name: 'reference',
      label: 'Référence',
      icon: 'IconHash',
      defaultValue: "''",
    },
    {
      universalIdentifier: CONVENTION_CABINET,
      type: FieldType.RELATION,
      name: 'cabinet',
      label: 'Cabinet',
      icon: 'IconBuildingBank',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_CONVENTIONS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.CASCADE,
        joinColumnName: 'cabinetId',
      },
    },
    {
      universalIdentifier: CONVENTION_DATE_SIGNATURE,
      type: FieldType.DATE,
      name: 'dateSignature',
      label: 'Date de signature',
      icon: 'IconSignature',
      isNullable: true,
    },
    {
      universalIdentifier: CONVENTION_DATE_ECHEANCE,
      type: FieldType.DATE,
      name: 'dateEcheance',
      label: "Date d'échéance",
      icon: 'IconCalendarDue',
      isNullable: true,
    },
    {
      universalIdentifier: CONVENTION_TAUX_RETROCESSION,
      type: FieldType.NUMBER,
      name: 'tauxRetrocession',
      label: 'Taux de rétrocession négocié',
      icon: 'IconPercentage',
      isNullable: true,
      universalSettings: { decimals: 2, type: 'percentage' },
    },
    {
      universalIdentifier: CONVENTION_GAMMES,
      type: FieldType.MULTI_SELECT,
      name: 'gammesAutorisees',
      label: 'Gammes autorisées',
      icon: 'IconLayersSubtract',
      isNullable: true,
      options: buildOptions(CONVENTION_GAMMES, [
        { value: 'ASSURANCE_VIE', label: 'Assurance vie', color: 'blue' },
        { value: 'PER', label: 'PER', color: 'green' },
        { value: 'CAPITALISATION', label: 'Capitalisation', color: 'purple' },
        { value: 'SCPI', label: 'SCPI', color: 'orange' },
      ]),
    },
    {
      universalIdentifier: CONVENTION_STATUT,
      type: FieldType.SELECT,
      name: 'statut',
      label: 'Statut',
      icon: 'IconProgressCheck',
      defaultValue: "'EN_SIGNATURE'",
      options: buildOptions(CONVENTION_STATUT, [
        { value: 'EN_SIGNATURE', label: 'En signature', color: 'yellow' },
        { value: 'ACTIVE', label: 'Active', color: 'green' },
        { value: 'SUSPENDUE', label: 'Suspendue', color: 'orange' },
        { value: 'RESILIEE', label: 'Résiliée', color: 'red' },
      ]),
    },
    {
      universalIdentifier: CONVENTION_PARTENAIRE_USER,
      type: FieldType.RELATION,
      name: 'partenaireUser',
      label: 'Utilisateur partenaire',
      icon: 'IconUserShield',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: MEMBER_CONVENTIONS_PARTENAIRE,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'partenaireUserId',
      },
    },
  ],
});
