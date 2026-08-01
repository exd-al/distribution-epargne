import { FieldType, defineObject } from 'twenty-sdk/define';

import { buildOptions } from 'src/constants/build-options';
import {
  PRODUIT_CODE,
  PRODUIT_FAMILLE,
  PRODUIT_GAMME,
  PRODUIT_NOM,
  PRODUIT_STATUT,
  PRODUIT_TAUX_RETROCESSION,
} from 'src/constants/field-ids';
import { PRODUIT_OBJECT_ID } from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: PRODUIT_OBJECT_ID,
  nameSingular: 'produit',
  namePlural: 'produits',
  labelSingular: 'Produit',
  labelPlural: 'Produits',
  description: "Référentiel des produits d'épargne distribués par le réseau",
  icon: 'IconPackage',
  labelIdentifierFieldMetadataUniversalIdentifier: PRODUIT_NOM,
  fields: [
    {
      universalIdentifier: PRODUIT_NOM,
      type: FieldType.TEXT,
      name: 'nom',
      label: 'Nom',
      icon: 'IconAbc',
      defaultValue: "''",
    },
    {
      universalIdentifier: PRODUIT_CODE,
      type: FieldType.TEXT,
      name: 'codeProduit',
      label: 'Code produit',
      icon: 'IconHash',
      isNullable: true,
    },
    {
      universalIdentifier: PRODUIT_FAMILLE,
      type: FieldType.SELECT,
      name: 'famille',
      label: 'Famille',
      icon: 'IconCategory',
      isNullable: true,
      options: buildOptions(PRODUIT_FAMILLE, [
        { value: 'ASSURANCE_VIE', label: 'Assurance vie', color: 'blue' },
        { value: 'PER', label: 'PER', color: 'green' },
        { value: 'CAPITALISATION', label: 'Capitalisation', color: 'purple' },
        { value: 'SCPI', label: 'SCPI', color: 'orange' },
      ]),
    },
    {
      universalIdentifier: PRODUIT_GAMME,
      type: FieldType.TEXT,
      name: 'gamme',
      label: 'Gamme',
      icon: 'IconLayersSubtract',
      isNullable: true,
    },
    {
      universalIdentifier: PRODUIT_TAUX_RETROCESSION,
      type: FieldType.NUMBER,
      name: 'tauxRetrocession',
      label: 'Taux de rétrocession',
      icon: 'IconPercentage',
      isNullable: true,
      universalSettings: { decimals: 2, type: 'percentage' },
    },
    {
      universalIdentifier: PRODUIT_STATUT,
      type: FieldType.SELECT,
      name: 'statut',
      label: 'Statut',
      icon: 'IconProgressCheck',
      defaultValue: "'COMMERCIALISE'",
      options: buildOptions(PRODUIT_STATUT, [
        { value: 'COMMERCIALISE', label: 'Commercialisé', color: 'green' },
        { value: 'FERME', label: 'Fermé', color: 'gray' },
      ]),
    },
  ],
});
