import { FieldType, defineObject } from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  CAMPAGNE_BUDGET,
  CAMPAGNE_DATE_DEBUT,
  CAMPAGNE_DATE_FIN,
  CAMPAGNE_NOM,
  CAMPAGNE_OBJECTIF_COLLECTE,
  CAMPAGNE_REGION_CIBLE,
  CAMPAGNE_STATUT,
  CAMPAGNE_TYPE,
} from 'src/constants/field-ids';
import {
  CAMPAGNE_OBJECT_ID,
  REGIONS,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: CAMPAGNE_OBJECT_ID,
  nameSingular: 'campagneAnimation',
  namePlural: 'campagnesAnimation',
  labelSingular: "Campagne d'animation",
  labelPlural: "Campagnes d'animation",
  description:
    'Action collective menée auprès du réseau: webinaire, road-show, incentive, petit-déjeuner',
  icon: 'IconSpeakerphone',
  labelIdentifierFieldMetadataUniversalIdentifier: CAMPAGNE_NOM,
  fields: [
    {
      universalIdentifier: CAMPAGNE_NOM,
      type: FieldType.TEXT,
      name: 'nom',
      label: 'Nom',
      icon: 'IconAbc',
      defaultValue: "''",
    },
    {
      universalIdentifier: CAMPAGNE_TYPE,
      type: FieldType.SELECT,
      name: 'typeCampagne',
      label: 'Type',
      icon: 'IconCategory',
      defaultValue: "'WEBINAIRE'",
      options: buildOptions(CAMPAGNE_TYPE, [
        { value: 'WEBINAIRE', label: 'Webinaire', color: 'blue' },
        { value: 'ROADSHOW', label: 'Road-show', color: 'purple' },
        { value: 'INCENTIVE', label: 'Incentive', color: 'orange' },
        { value: 'PETIT_DEJEUNER', label: 'Petit-déjeuner', color: 'green' },
      ]),
    },
    {
      universalIdentifier: CAMPAGNE_DATE_DEBUT,
      type: FieldType.DATE,
      name: 'dateDebut',
      label: 'Date de début',
      icon: 'IconCalendarPlus',
      isNullable: true,
    },
    {
      universalIdentifier: CAMPAGNE_DATE_FIN,
      type: FieldType.DATE,
      name: 'dateFin',
      label: 'Date de fin',
      icon: 'IconCalendarMinus',
      isNullable: true,
    },
    {
      universalIdentifier: CAMPAGNE_BUDGET,
      type: FieldType.CURRENCY,
      name: 'budget',
      label: 'Budget',
      icon: 'IconCoins',
      isNullable: true,
    },
    {
      universalIdentifier: CAMPAGNE_OBJECTIF_COLLECTE,
      type: FieldType.CURRENCY,
      name: 'objectifCollecte',
      label: 'Objectif de collecte',
      icon: 'IconTargetArrow',
      isNullable: true,
    },
    {
      universalIdentifier: CAMPAGNE_REGION_CIBLE,
      type: FieldType.SELECT,
      name: 'regionCible',
      label: 'Région cible',
      icon: 'IconMap',
      isNullable: true,
      options: buildOptions(CAMPAGNE_REGION_CIBLE, [...REGIONS]),
    },
    {
      universalIdentifier: CAMPAGNE_STATUT,
      type: FieldType.SELECT,
      name: 'statut',
      label: 'Statut',
      icon: 'IconProgressCheck',
      defaultValue: "'PLANIFIEE'",
      options: buildOptions(CAMPAGNE_STATUT, [
        { value: 'PLANIFIEE', label: 'Planifiée', color: 'blue' },
        { value: 'EN_COURS', label: 'En cours', color: 'yellow' },
        { value: 'TERMINEE', label: 'Terminée', color: 'green' },
        { value: 'ANNULEE', label: 'Annulée', color: 'gray' },
      ]),
    },
  ],
});
