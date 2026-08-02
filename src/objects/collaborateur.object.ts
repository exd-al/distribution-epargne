import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  AGENCE_COLLABORATEURS,
  COLLABORATEUR_AGENCE,
  COLLABORATEUR_CODE_AGENCE,
  COLLABORATEUR_DATE_ENTREE,
  COLLABORATEUR_EMAIL_PRO,
  COLLABORATEUR_EQUIPE,
  COLLABORATEUR_FONCTION,
  COLLABORATEUR_IDENTITE,
  COLLABORATEUR_MANAGER,
  COLLABORATEUR_MATRICULE,
  COLLABORATEUR_MATRICULE_MANAGER,
  COLLABORATEUR_NOM,
  COLLABORATEUR_REGION,
  COLLABORATEUR_STATUT,
  COLLABORATEUR_UTILISATEUR,
  MEMBER_COLLABORATEURS,
} from 'src/constants/field-ids';
import {
  AGENCE_OBJECT_ID,
  COLLABORATEUR_OBJECT_ID,
  REGIONS,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: COLLABORATEUR_OBJECT_ID,
  nameSingular: 'collaborateur',
  namePlural: 'collaborateurs',
  labelSingular: 'Collaborateur',
  labelPlural: 'Collaborateurs',
  description:
    "Salarié du réseau: conseiller, responsable d'agence, inspecteur ou directeur régional",
  icon: 'IconUserCog',
  labelIdentifierFieldMetadataUniversalIdentifier: COLLABORATEUR_NOM,
  fields: [
    {
      universalIdentifier: COLLABORATEUR_NOM,
      type: FieldType.TEXT,
      name: 'nomComplet',
      label: 'Nom complet',
      icon: 'IconAbc',
      defaultValue: "''",
    },
    {
      universalIdentifier: COLLABORATEUR_IDENTITE,
      type: FieldType.FULL_NAME,
      name: 'identite',
      label: 'Identité',
      icon: 'IconUser',
      isNullable: true,
    },
    {
      // Clé naturelle reprise du SIRH, sur laquelle s'appuie le cloisonnement
      // au portefeuille d'un conseiller.
      universalIdentifier: COLLABORATEUR_MATRICULE,
      type: FieldType.TEXT,
      name: 'matricule',
      label: 'Matricule',
      icon: 'IconId',
      defaultValue: "''",
    },
    {
      universalIdentifier: COLLABORATEUR_EMAIL_PRO,
      type: FieldType.EMAILS,
      name: 'emailPro',
      label: 'Email professionnel',
      icon: 'IconMail',
      isNullable: true,
    },
    {
      universalIdentifier: COLLABORATEUR_FONCTION,
      type: FieldType.SELECT,
      name: 'fonction',
      label: 'Fonction',
      icon: 'IconBriefcase',
      isNullable: true,
      options: buildOptions(COLLABORATEUR_FONCTION, [
        {
          value: 'DIRECTEUR_REGIONAL',
          label: 'Directeur régional',
          color: 'purple',
        },
        { value: 'INSPECTEUR', label: 'Inspecteur', color: 'blue' },
        {
          value: 'RESPONSABLE_AGENCE',
          label: "Responsable d'agence",
          color: 'turquoise',
        },
        {
          value: 'CONSEILLER_SALARIE',
          label: 'Conseiller salarié',
          color: 'green',
        },
        { value: 'SIEGE', label: 'Siège', color: 'gray' },
      ]),
    },
    {
      universalIdentifier: COLLABORATEUR_DATE_ENTREE,
      type: FieldType.DATE,
      name: 'dateEntree',
      label: "Date d'entrée",
      icon: 'IconCalendarPlus',
      isNullable: true,
    },
    {
      universalIdentifier: COLLABORATEUR_STATUT,
      type: FieldType.SELECT,
      name: 'statut',
      label: 'Statut',
      icon: 'IconProgressCheck',
      defaultValue: "'ACTIF'",
      options: buildOptions(COLLABORATEUR_STATUT, [
        { value: 'ACTIF', label: 'Actif', color: 'green' },
        { value: 'SORTI', label: 'Sorti', color: 'gray' },
      ]),
    },
    {
      universalIdentifier: COLLABORATEUR_REGION,
      type: FieldType.SELECT,
      name: 'regionCommerciale',
      label: 'Région commerciale',
      icon: 'IconMap',
      isNullable: true,
      options: buildOptions(COLLABORATEUR_REGION, [...REGIONS]),
    },
    {
      universalIdentifier: COLLABORATEUR_CODE_AGENCE,
      type: FieldType.TEXT,
      name: 'codeAgence',
      label: 'Code agence',
      icon: 'IconHash',
      isNullable: true,
    },
    {
      universalIdentifier: COLLABORATEUR_MATRICULE_MANAGER,
      type: FieldType.TEXT,
      name: 'matriculeManager',
      label: 'Matricule du manager',
      icon: 'IconId',
      isNullable: true,
    },
    {
      universalIdentifier: COLLABORATEUR_AGENCE,
      type: FieldType.RELATION,
      name: 'agence',
      label: 'Agence',
      icon: 'IconBuildingStore',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier: AGENCE_OBJECT_ID,
      relationTargetFieldMetadataUniversalIdentifier: AGENCE_COLLABORATEURS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'agenceId',
      },
    },
    {
      universalIdentifier: COLLABORATEUR_MANAGER,
      type: FieldType.RELATION,
      name: 'manager',
      label: 'Manager',
      icon: 'IconHierarchy',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier: COLLABORATEUR_OBJECT_ID,
      relationTargetFieldMetadataUniversalIdentifier: COLLABORATEUR_EQUIPE,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'managerId',
      },
    },
    {
      // La fiche collaborateur est la source de vérité de l'organigramme; le membre du
      // workspace n'en est que la projection, utilisée pour le cloisonnement. Le lien
      // reste optionnel car tous les collaborateurs n'ont pas de siège dans l'outil.
      universalIdentifier: COLLABORATEUR_UTILISATEUR,
      type: FieldType.RELATION,
      name: 'utilisateur',
      label: 'Utilisateur',
      icon: 'IconUserShield',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember
          .universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: MEMBER_COLLABORATEURS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'utilisateurId',
      },
    },
  ],
});
