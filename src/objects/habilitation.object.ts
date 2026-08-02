import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  COMPANY_HABILITATIONS,
  HABILITATION_CABINET,
  HABILITATION_COMMENTAIRE_VALIDATION,
  HABILITATION_CONSEILLER,
  HABILITATION_DATE_DEPOT,
  HABILITATION_DATE_EXPIRATION,
  HABILITATION_DATE_OBTENTION,
  HABILITATION_DEPOSE_PAR,
  HABILITATION_FICHIER,
  HABILITATION_JUSTIFICATIF,
  HABILITATION_LIBELLE,
  HABILITATION_PARTENAIRE_USER,
  HABILITATION_REGION,
  HABILITATION_STATUT,
  HABILITATION_STATUT_VALIDATION,
  HABILITATION_TYPE,
  MEMBER_HABILITATIONS_DEPOSEES,
  MEMBER_HABILITATIONS_PARTENAIRE,
  PERSON_HABILITATIONS,
} from 'src/constants/field-ids';
import {
  HABILITATION_OBJECT_ID,
  REGIONS,
} from 'src/constants/universal-identifiers';

// L'habilitation est aussi le support de la conformité déclarative: un document déposé par
// un cabinet n'est pas un objet à part, c'est l'habilitation elle-même avec sa pièce et son
// circuit de validation. La pièce est un champ FILES porté par la ligne et non un
// `attachment`, dont les permissions sont globales et ouvriraient tout le workspace.
export default defineObject({
  universalIdentifier: HABILITATION_OBJECT_ID,
  nameSingular: 'habilitation',
  namePlural: 'habilitations',
  labelSingular: 'Habilitation',
  labelPlural: 'Habilitations',
  description:
    'Pièce de conformité ou habilitation commerciale du distributeur: ORIAS, RC Pro, formations DDA et LCB-FT, habilitation produit',
  icon: 'IconShieldCheck',
  labelIdentifierFieldMetadataUniversalIdentifier: HABILITATION_LIBELLE,
  fields: [
    {
      universalIdentifier: HABILITATION_LIBELLE,
      type: FieldType.TEXT,
      name: 'libelle',
      label: 'Libellé',
      icon: 'IconAbc',
      defaultValue: "''",
    },
    {
      universalIdentifier: HABILITATION_TYPE,
      type: FieldType.SELECT,
      name: 'typeHabilitation',
      label: 'Type',
      icon: 'IconCategory',
      defaultValue: "'ORIAS'",
      options: buildOptions(HABILITATION_TYPE, [
        { value: 'ORIAS', label: 'Immatriculation ORIAS', color: 'blue' },
        { value: 'RC_PRO', label: 'RC professionnelle', color: 'purple' },
        { value: 'DDA', label: 'Formation DDA', color: 'green' },
        { value: 'LCB_FT', label: 'Formation LCB-FT', color: 'orange' },
        { value: 'PRODUIT', label: 'Habilitation produit', color: 'turquoise' },
      ]),
    },
    {
      universalIdentifier: HABILITATION_CABINET,
      type: FieldType.RELATION,
      name: 'cabinet',
      label: 'Cabinet',
      icon: 'IconBuildingBank',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_HABILITATIONS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.CASCADE,
        joinColumnName: 'cabinetId',
      },
    },
    {
      universalIdentifier: HABILITATION_CONSEILLER,
      type: FieldType.RELATION,
      name: 'conseiller',
      label: 'Conseiller',
      icon: 'IconUser',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: PERSON_HABILITATIONS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'conseillerId',
      },
    },
    {
      universalIdentifier: HABILITATION_DATE_OBTENTION,
      type: FieldType.DATE,
      name: 'dateObtention',
      label: "Date d'obtention",
      icon: 'IconCalendarCheck',
      isNullable: true,
    },
    {
      universalIdentifier: HABILITATION_DATE_EXPIRATION,
      type: FieldType.DATE,
      name: 'dateExpiration',
      label: "Date d'expiration",
      icon: 'IconCalendarDue',
      isNullable: true,
    },
    {
      universalIdentifier: HABILITATION_STATUT,
      type: FieldType.SELECT,
      name: 'statut',
      label: 'Statut',
      icon: 'IconProgressCheck',
      defaultValue: "'VALIDE'",
      options: buildOptions(HABILITATION_STATUT, [
        { value: 'VALIDE', label: 'Valide', color: 'green' },
        { value: 'A_RENOUVELER', label: 'À renouveler', color: 'orange' },
        { value: 'EXPIREE', label: 'Expirée', color: 'red' },
      ]),
    },
    {
      universalIdentifier: HABILITATION_JUSTIFICATIF,
      type: FieldType.LINKS,
      name: 'justificatif',
      label: 'Justificatif',
      icon: 'IconPaperclip',
      isNullable: true,
    },
    {
      universalIdentifier: HABILITATION_FICHIER,
      type: FieldType.FILES,
      name: 'fichier',
      label: 'Pièce déposée',
      icon: 'IconFileUpload',
      isNullable: true,
      universalSettings: { maxNumberOfValues: 5 },
    },
    {
      universalIdentifier: HABILITATION_STATUT_VALIDATION,
      type: FieldType.SELECT,
      name: 'statutValidation',
      label: 'Statut de validation',
      icon: 'IconChecklist',
      defaultValue: "'NON_REQUISE'",
      options: buildOptions(HABILITATION_STATUT_VALIDATION, [
        { value: 'NON_REQUISE', label: 'Non requise', color: 'gray' },
        { value: 'A_VALIDER', label: 'À valider', color: 'yellow' },
        { value: 'VALIDEE', label: 'Validée', color: 'green' },
        { value: 'REJETEE', label: 'Rejetée', color: 'red' },
      ]),
    },
    {
      universalIdentifier: HABILITATION_DATE_DEPOT,
      type: FieldType.DATE_TIME,
      name: 'dateDepot',
      label: 'Date de dépôt',
      icon: 'IconCalendarPlus',
      isNullable: true,
    },
    {
      universalIdentifier: HABILITATION_COMMENTAIRE_VALIDATION,
      type: FieldType.TEXT,
      name: 'commentaireValidation',
      label: 'Commentaire de validation',
      icon: 'IconMessage',
      isNullable: true,
    },
    {
      universalIdentifier: HABILITATION_DEPOSE_PAR,
      type: FieldType.RELATION,
      name: 'deposePar',
      label: 'Déposée par',
      icon: 'IconUserUp',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier:
        MEMBER_HABILITATIONS_DEPOSEES,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'deposeParId',
      },
    },
    {
      universalIdentifier: HABILITATION_PARTENAIRE_USER,
      type: FieldType.RELATION,
      name: 'partenaireUser',
      label: 'Utilisateur partenaire',
      icon: 'IconUserShield',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier:
        MEMBER_HABILITATIONS_PARTENAIRE,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'partenaireUserId',
      },
    },
    {
      universalIdentifier: HABILITATION_REGION,
      type: FieldType.SELECT,
      name: 'regionCommerciale',
      label: 'Région commerciale',
      icon: 'IconMap',
      isNullable: true,
      options: buildOptions(HABILITATION_REGION, [...REGIONS]),
    },
  ],
});
