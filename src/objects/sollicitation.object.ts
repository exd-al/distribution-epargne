import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  CAMPAGNE_SOLLICITATIONS,
  COMPANY_SOLLICITATIONS,
  MEMBER_SOLLICITATIONS_ASSIGNEES,
  MEMBER_SOLLICITATIONS_PARTENAIRE,
  SOLLICITATION_CABINET,
  SOLLICITATION_CAMPAGNE,
  SOLLICITATION_DATE_ECHEANCE,
  SOLLICITATION_DATE_OUVERTURE,
  SOLLICITATION_DATE_RESOLUTION,
  SOLLICITATION_HORS_SLA,
  SOLLICITATION_INSPECTEUR,
  SOLLICITATION_MESSAGE,
  SOLLICITATION_OBJET,
  SOLLICITATION_PARTENAIRE_USER,
  SOLLICITATION_PRIORITE,
  SOLLICITATION_REFERENCE,
  SOLLICITATION_REGION,
  SOLLICITATION_REPONSE,
  SOLLICITATION_STATUT,
  SOLLICITATION_TYPE,
} from 'src/constants/field-ids';
import {
  CAMPAGNE_OBJECT_ID,
  REGIONS,
  SOLLICITATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

// Le flux courant de la relation cabinet: question, demande de documentation, inscription
// à un événement, réclamation. Objet distinct de la demande, dont le SLA se compte en
// jours et la volumétrie en dizaines, là où une sollicitation se compte en heures.
//
// `horsSla` est matérialisé et non déduit de `dateEcheance` à l'affichage: sans champ
// stocké, il ne remonterait ni dans un filtre de vue, ni dans un agrégat.
export default defineObject({
  universalIdentifier: SOLLICITATION_OBJECT_ID,
  nameSingular: 'sollicitation',
  namePlural: 'sollicitations',
  labelSingular: 'Sollicitation',
  labelPlural: 'Sollicitations',
  description:
    "Demande courante d'un cabinet: information, support, documentation, inscription, réclamation",
  icon: 'IconMessageQuestion',
  labelIdentifierFieldMetadataUniversalIdentifier: SOLLICITATION_REFERENCE,
  fields: [
    {
      universalIdentifier: SOLLICITATION_REFERENCE,
      type: FieldType.TEXT,
      name: 'reference',
      label: 'Référence',
      icon: 'IconHash',
      defaultValue: "''",
    },
    {
      universalIdentifier: SOLLICITATION_TYPE,
      type: FieldType.SELECT,
      name: 'typeSollicitation',
      label: 'Type',
      icon: 'IconCategory',
      defaultValue: "'INFORMATION'",
      options: buildOptions(SOLLICITATION_TYPE, [
        { value: 'INFORMATION', label: 'Information', color: 'blue' },
        {
          value: 'SUPPORT_TECHNIQUE',
          label: 'Support technique',
          color: 'purple',
        },
        { value: 'DOCUMENTATION', label: 'Documentation', color: 'turquoise' },
        {
          value: 'INSCRIPTION_EVENEMENT',
          label: 'Inscription à un événement',
          color: 'green',
        },
        { value: 'RECLAMATION', label: 'Réclamation', color: 'red' },
      ]),
    },
    {
      universalIdentifier: SOLLICITATION_OBJET,
      type: FieldType.TEXT,
      name: 'objet',
      label: 'Objet',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: SOLLICITATION_MESSAGE,
      type: FieldType.TEXT,
      name: 'message',
      label: 'Message',
      icon: 'IconMessage',
      isNullable: true,
    },
    {
      universalIdentifier: SOLLICITATION_STATUT,
      type: FieldType.SELECT,
      name: 'statut',
      label: 'Statut',
      icon: 'IconProgressCheck',
      defaultValue: "'OUVERTE'",
      options: buildOptions(SOLLICITATION_STATUT, [
        { value: 'OUVERTE', label: 'Ouverte', color: 'blue' },
        { value: 'EN_COURS', label: 'En cours', color: 'yellow' },
        {
          value: 'EN_ATTENTE_CABINET',
          label: 'En attente du cabinet',
          color: 'orange',
        },
        { value: 'RESOLUE', label: 'Résolue', color: 'green' },
        { value: 'CLOTUREE', label: 'Clôturée', color: 'gray' },
      ]),
    },
    {
      universalIdentifier: SOLLICITATION_PRIORITE,
      type: FieldType.SELECT,
      name: 'priorite',
      label: 'Priorité',
      icon: 'IconFlag',
      defaultValue: "'NORMALE'",
      options: buildOptions(SOLLICITATION_PRIORITE, [
        { value: 'BASSE', label: 'Basse', color: 'gray' },
        { value: 'NORMALE', label: 'Normale', color: 'blue' },
        { value: 'HAUTE', label: 'Haute', color: 'red' },
      ]),
    },
    {
      universalIdentifier: SOLLICITATION_DATE_OUVERTURE,
      type: FieldType.DATE_TIME,
      name: 'dateOuverture',
      label: "Date d'ouverture",
      icon: 'IconCalendarPlus',
      isNullable: true,
    },
    {
      universalIdentifier: SOLLICITATION_DATE_ECHEANCE,
      type: FieldType.DATE_TIME,
      name: 'dateEcheance',
      label: 'Échéance de traitement',
      icon: 'IconCalendarDue',
      isNullable: true,
    },
    {
      universalIdentifier: SOLLICITATION_DATE_RESOLUTION,
      type: FieldType.DATE_TIME,
      name: 'dateResolution',
      label: 'Date de résolution',
      icon: 'IconCalendarCheck',
      isNullable: true,
    },
    {
      universalIdentifier: SOLLICITATION_HORS_SLA,
      type: FieldType.BOOLEAN,
      name: 'horsSla',
      label: 'Hors SLA',
      icon: 'IconAlarm',
      defaultValue: false,
    },
    {
      universalIdentifier: SOLLICITATION_REPONSE,
      type: FieldType.TEXT,
      name: 'reponse',
      label: 'Réponse',
      icon: 'IconMessageReply',
      isNullable: true,
    },
    {
      universalIdentifier: SOLLICITATION_REGION,
      type: FieldType.SELECT,
      name: 'regionCommerciale',
      label: 'Région commerciale',
      icon: 'IconMap',
      isNullable: true,
      options: buildOptions(SOLLICITATION_REGION, [...REGIONS]),
    },
    {
      universalIdentifier: SOLLICITATION_CABINET,
      type: FieldType.RELATION,
      name: 'cabinet',
      label: 'Cabinet',
      icon: 'IconBuildingBank',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_SOLLICITATIONS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'cabinetId',
      },
    },
    {
      universalIdentifier: SOLLICITATION_PARTENAIRE_USER,
      type: FieldType.RELATION,
      name: 'partenaireUser',
      label: 'Utilisateur partenaire',
      icon: 'IconUserShield',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier:
        MEMBER_SOLLICITATIONS_PARTENAIRE,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'partenaireUserId',
      },
    },
    {
      universalIdentifier: SOLLICITATION_INSPECTEUR,
      type: FieldType.RELATION,
      name: 'inspecteur',
      label: 'Inspecteur',
      icon: 'IconUserStar',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier:
        MEMBER_SOLLICITATIONS_ASSIGNEES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'inspecteurId',
      },
    },
    {
      universalIdentifier: SOLLICITATION_CAMPAGNE,
      type: FieldType.RELATION,
      name: 'campagne',
      label: 'Campagne',
      icon: 'IconSpeakerphone',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier: CAMPAGNE_OBJECT_ID,
      relationTargetFieldMetadataUniversalIdentifier: CAMPAGNE_SOLLICITATIONS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'campagneId',
      },
    },
  ],
});
