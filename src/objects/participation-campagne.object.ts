import {
  FieldType,
  OnDeleteAction,
  RelationType,
  STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS,
  defineObject,
} from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  CAMPAGNE_PARTICIPATIONS,
  COMPANY_PARTICIPATIONS,
  PARTICIPATION_CABINET,
  PARTICIPATION_CAMPAGNE,
  PARTICIPATION_COLLECTE_90J,
  PARTICIPATION_LIBELLE,
  PARTICIPATION_STATUT,
  PARTICIPATION_PARTENAIRE_USER,
  MEMBER_PARTICIPATIONS_PARTENAIRE,
} from 'src/constants/field-ids';
import {
  CAMPAGNE_OBJECT_ID,
  PARTICIPATION_OBJECT_ID,
} from 'src/constants/universal-identifiers';

// Table de jonction campagne / cabinet. `collecte90j` mesure le ROI de l'animation.
export default defineObject({
  universalIdentifier: PARTICIPATION_OBJECT_ID,
  nameSingular: 'participationCampagne',
  namePlural: 'participationsCampagne',
  labelSingular: 'Participation',
  labelPlural: 'Participations',
  description: "Participation d'un cabinet à une campagne d'animation",
  icon: 'IconUserCheck',
  isSearchable: false,
  labelIdentifierFieldMetadataUniversalIdentifier: PARTICIPATION_LIBELLE,
  fields: [
    {
      universalIdentifier: PARTICIPATION_LIBELLE,
      type: FieldType.TEXT,
      name: 'libelle',
      label: 'Libellé',
      icon: 'IconAbc',
      defaultValue: "''",
    },
    {
      universalIdentifier: PARTICIPATION_CAMPAGNE,
      type: FieldType.RELATION,
      name: 'campagne',
      label: 'Campagne',
      icon: 'IconSpeakerphone',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier: CAMPAGNE_OBJECT_ID,
      relationTargetFieldMetadataUniversalIdentifier: CAMPAGNE_PARTICIPATIONS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.CASCADE,
        joinColumnName: 'campagneId',
      },
    },
    {
      universalIdentifier: PARTICIPATION_CABINET,
      type: FieldType.RELATION,
      name: 'cabinet',
      label: 'Cabinet',
      icon: 'IconBuildingBank',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: COMPANY_PARTICIPATIONS,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.CASCADE,
        joinColumnName: 'cabinetId',
      },
    },
    {
      universalIdentifier: PARTICIPATION_STATUT,
      type: FieldType.SELECT,
      name: 'statutInscription',
      label: 'Statut',
      icon: 'IconProgressCheck',
      defaultValue: "'INVITE'",
      options: buildOptions(PARTICIPATION_STATUT, [
        { value: 'INVITE', label: 'Invité', color: 'gray' },
        { value: 'INSCRIT', label: 'Inscrit', color: 'blue' },
        { value: 'PRESENT', label: 'Présent', color: 'green' },
        { value: 'ABSENT', label: 'Absent', color: 'red' },
      ]),
    },
    {
      universalIdentifier: PARTICIPATION_COLLECTE_90J,
      type: FieldType.CURRENCY,
      name: 'collecte90j',
      label: 'Collecte à 90 jours',
      icon: 'IconTrendingUp',
      isNullable: true,
    },
    {
      universalIdentifier: PARTICIPATION_PARTENAIRE_USER,
      type: FieldType.RELATION,
      name: 'partenaireUser',
      label: 'Utilisateur partenaire',
      icon: 'IconUserShield',
      isNullable: true,
      relationTargetObjectMetadataUniversalIdentifier:
        STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.workspaceMember.universalIdentifier,
      relationTargetFieldMetadataUniversalIdentifier: MEMBER_PARTICIPATIONS_PARTENAIRE,
      universalSettings: {
        relationType: RelationType.MANY_TO_ONE,
        onDelete: OnDeleteAction.SET_NULL,
        joinColumnName: 'partenaireUserId',
      },
    },
  ],
});
