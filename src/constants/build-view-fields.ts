import { ViewFilterOperand } from 'twenty-sdk/define';

type ViewFieldDefinition = {
  fieldMetadataUniversalIdentifier: string;
  size?: number;
};

// Les identifiants de champs de vue sont dérivés de l'identifiant de la vue
// (qui porte toujours `000000000000` en dernier groupe) plus la position.
export const buildViewFields = (
  viewUniversalIdentifier: string,
  definitions: readonly ViewFieldDefinition[],
) => {
  const prefix = viewUniversalIdentifier.slice(0, -2);

  return definitions.map((definition, index) => ({
    universalIdentifier: `${prefix}${(index + 1)
      .toString()
      .padStart(2, '0')}`,
    fieldMetadataUniversalIdentifier:
      definition.fieldMetadataUniversalIdentifier,
    position: index,
    isVisible: true,
    ...(definition.size === undefined ? {} : { size: definition.size }),
  }));
};

// Toutes les vues cabinet ne montrent que les entreprises du réseau de distribution,
// reconnaissables à leur immatriculation ORIAS. Les autres comptes du workspace ne
// sont pas des distributeurs.
export const buildFiltreCabinet = (
  viewUniversalIdentifier: string,
  fieldMetadataUniversalIdentifier: string,
) => {
  const [objectPrefix, viewSuffix] = viewUniversalIdentifier.split('-');

  return {
    universalIdentifier: `${objectPrefix}-${viewSuffix}-4000-b000-000000000001`,
    fieldMetadataUniversalIdentifier,
    operand: ViewFilterOperand.IS_NOT_EMPTY,
    value: '',
  };
};

export const buildViewGroups = (
  viewUniversalIdentifier: string,
  fieldValues: readonly string[],
) => {
  const [objectPrefix, viewSuffix] = viewUniversalIdentifier.split('-');

  return fieldValues.map((fieldValue, index) => ({
    universalIdentifier: `${objectPrefix}-${viewSuffix}-4000-9000-${(index + 1)
      .toString()
      .padStart(12, '0')}`,
    fieldValue,
    position: index,
    isVisible: true,
  }));
};
