import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  COMPANY_VISITES,
  MEMBER_VISITES,
  PERSON_VISITES,
  VISITE_CABINET,
  VISITE_CANAL,
  VISITE_COMPTE_RENDU,
  VISITE_DATE,
  VISITE_DATE_PROCHAINE_ACTION,
  VISITE_INSPECTEUR,
  VISITE_INTERLOCUTEUR,
  VISITE_OBJET,
  VISITE_PROCHAINE_ACTION,
  VISITE_SYNTHESE_IA,
} from 'src/constants/field-ids';
import { VISITE_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: VISITE_OBJECT_ID,
  nameSingular: 'visite',
  namePlural: 'visites',
  labelSingular: 'Visite',
  labelPlural: 'Visites',
  description:
    "Rendez-vous d'animation avec un cabinet et son compte rendu commercial",
  icon: 'IconCalendarEvent',
  labelIdentifierFieldMetadataUniversalIdentifier: VISITE_OBJET,
  fields: [
    {
      universalIdentifier: VISITE_OBJET,
      type: FieldType.TEXT,
      name: 'objet',
      label: 'Objet',
      icon: 'IconAbc',
      defaultValue: "''",
    },
    {
      universalIdentifier: VISITE_CABINET,
      type: FieldType.RELATION,
      name: 'cabinet',
      label: 'Cabinet',
      icon: 'IconBuildingBank',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_VISITES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.CASCADE,
        joinColumnName: 'cabinetId',
      },
    },
    {
      universalIdentifier: VISITE_INTERLOCUTEUR,
      type: FieldType.RELATION,
      name: 'interlocuteur',
      label: 'Interlocuteur',
      icon: 'IconUser',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: PERSON_VISITES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'interlocuteurId',
      },
    },
    {
      universalIdentifier: VISITE_INSPECTEUR,
      type: FieldType.RELATION,
      name: 'inspecteur',
      label: 'Inspecteur',
      icon: 'IconUserStar',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
          .universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: MEMBER_VISITES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'inspecteurId',
      },
    },
    {
      universalIdentifier: VISITE_DATE,
      type: FieldType.DATE_TIME,
      name: 'dateVisite',
      label: 'Date de visite',
      icon: 'IconCalendarEvent',
      isNullable: true,
    },
    {
      universalIdentifier: VISITE_CANAL,
      type: FieldType.SELECT,
      name: 'canal',
      label: 'Canal',
      icon: 'IconDeviceLaptop',
      defaultValue: "'PHYSIQUE'",
      options: buildOptions(VISITE_CANAL, [
        { value: 'PHYSIQUE', label: 'Physique', color: 'green' },
        { value: 'VISIO', label: 'Visioconférence', color: 'blue' },
        { value: 'TELEPHONE', label: 'Téléphone', color: 'gray' },
      ]),
    },
    {
      universalIdentifier: VISITE_COMPTE_RENDU,
      type: FieldType.TEXT,
      name: 'compteRendu',
      label: 'Compte rendu',
      icon: 'IconNotes',
      isNullable: true,
      universalSettings: { displayedMaxRows: 6 },
    },
    {
      // Rempli par l'agent, jamais saisi à la main.
      universalIdentifier: VISITE_SYNTHESE_IA,
      type: FieldType.TEXT,
      name: 'syntheseIa',
      label: 'Synthèse IA',
      icon: 'IconSparkles',
      isNullable: true,
      universalSettings: { displayedMaxRows: 6 },
    },
    {
      universalIdentifier: VISITE_PROCHAINE_ACTION,
      type: FieldType.TEXT,
      name: 'prochaineAction',
      label: 'Prochaine action',
      icon: 'IconArrowRight',
      isNullable: true,
    },
    {
      universalIdentifier: VISITE_DATE_PROCHAINE_ACTION,
      type: FieldType.DATE,
      name: 'dateProchaineAction',
      label: 'Échéance de la prochaine action',
      icon: 'IconCalendarDue',
      isNullable: true,
    },
  ],
});
