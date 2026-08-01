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
  HABILITATION_CONSEILLER,
  HABILITATION_DATE_EXPIRATION,
  HABILITATION_DATE_OBTENTION,
  HABILITATION_JUSTIFICATIF,
  HABILITATION_LIBELLE,
  HABILITATION_STATUT,
  HABILITATION_TYPE,
  PERSON_HABILITATIONS,
} from 'src/constants/field-ids';
import { HABILITATION_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: HABILITATION_OBJECT_ID,
  nameSingular: 'habilitation',
  namePlural: 'habilitations',
  labelSingular: 'Habilitation',
  labelPlural: 'Habilitations',
  description:
    'Pièce de conformité du distributeur: ORIAS, RC Pro, formation DDA, LCB-FT',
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
  ],
});
