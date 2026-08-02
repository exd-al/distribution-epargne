import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  AGENCE_ADRESSE,
  AGENCE_CODE,
  AGENCE_DATE_OUVERTURE,
  AGENCE_DIRECTEUR_REGIONAL,
  AGENCE_EFFECTIF_CIBLE,
  AGENCE_NOM,
  AGENCE_REGION,
  AGENCE_RESPONSABLE,
  AGENCE_STATUT,
  AGENCE_TYPE,
  MEMBER_AGENCES_ANIMEES,
  MEMBER_AGENCES_DIRIGEES,
} from 'src/constants/field-ids';
import { AGENCE_OBJECT_ID, REGIONS } from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: AGENCE_OBJECT_ID,
  nameSingular: 'agence',
  namePlural: 'agences',
  labelSingular: 'Agence',
  labelPlural: 'Agences',
  description: 'Point de vente du réseau salarié',
  icon: 'IconBuildingStore',
  labelIdentifierFieldMetadataUniversalIdentifier: AGENCE_NOM,
  fields: [
    {
      universalIdentifier: AGENCE_NOM,
      type: FieldType.TEXT,
      name: 'nom',
      label: 'Nom',
      icon: 'IconAbc',
      defaultValue: "''",
    },
    {
      // Clé naturelle du réseau: c'est ce code, et non l'identifiant technique,
      // que les prédicats de cloisonnement comparent au périmètre du membre.
      universalIdentifier: AGENCE_CODE,
      type: FieldType.TEXT,
      name: 'codeAgence',
      label: 'Code agence',
      icon: 'IconHash',
      defaultValue: "''",
    },
    {
      universalIdentifier: AGENCE_ADRESSE,
      type: FieldType.ADDRESS,
      name: 'adresse',
      label: 'Adresse',
      icon: 'IconMapPin',
      isNullable: true,
    },
    {
      universalIdentifier: AGENCE_REGION,
      type: FieldType.SELECT,
      name: 'regionCommerciale',
      label: 'Région commerciale',
      icon: 'IconMap',
      isNullable: true,
      options: buildOptions(AGENCE_REGION, [...REGIONS]),
    },
    {
      universalIdentifier: AGENCE_TYPE,
      type: FieldType.SELECT,
      name: 'typeAgence',
      label: 'Type',
      icon: 'IconCategory',
      isNullable: true,
      options: buildOptions(AGENCE_TYPE, [
        { value: 'AGENCE', label: 'Agence', color: 'blue' },
        { value: 'BUREAU_CONSEIL', label: 'Bureau conseil', color: 'turquoise' },
        { value: 'POINT_ACCUEIL', label: "Point d'accueil", color: 'gray' },
        { value: 'DIGITALE', label: 'Agence digitale', color: 'purple' },
      ]),
    },
    {
      universalIdentifier: AGENCE_STATUT,
      type: FieldType.SELECT,
      name: 'statut',
      label: 'Statut',
      icon: 'IconProgressCheck',
      defaultValue: "'OUVERTE'",
      options: buildOptions(AGENCE_STATUT, [
        { value: 'EN_OUVERTURE', label: 'En ouverture', color: 'yellow' },
        { value: 'OUVERTE', label: 'Ouverte', color: 'green' },
        { value: 'FERMEE', label: 'Fermée', color: 'gray' },
      ]),
    },
    {
      universalIdentifier: AGENCE_DATE_OUVERTURE,
      type: FieldType.DATE,
      name: 'dateOuverture',
      label: "Date d'ouverture",
      icon: 'IconCalendarPlus',
      isNullable: true,
    },
    {
      universalIdentifier: AGENCE_EFFECTIF_CIBLE,
      type: FieldType.NUMBER,
      name: 'effectifCible',
      label: 'Effectif cible',
      icon: 'IconUsers',
      isNullable: true,
    },
    {
      universalIdentifier: AGENCE_DIRECTEUR_REGIONAL,
      type: FieldType.RELATION,
      name: 'directeurRegional',
      label: 'Directeur régional',
      icon: 'IconUserStar',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
          .universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: MEMBER_AGENCES_DIRIGEES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'directeurRegionalId',
      },
    },
    {
      universalIdentifier: AGENCE_RESPONSABLE,
      type: FieldType.RELATION,
      name: 'responsableAgence',
      label: "Responsable d'agence",
      icon: 'IconUserCheck',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
          .universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: MEMBER_AGENCES_ANIMEES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'responsableAgenceId',
      },
    },
  ],
});
