// Sous-ensemble de la palette de tags de Twenty utilisé par l'application.
type TagColor =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'turquoise'
  | 'blue'
  | 'purple'
  | 'gray';

type OptionDefinition = {
  value: string;
  label: string;
  color: TagColor;
};

// Les identifiants d'option doivent être uniques et stables entre deux synchros.
// On les dérive de l'identifiant du champ porteur, en réutilisant son suffixe dans
// le deuxième groupe de l'UUID pour ne jamais entrer en collision avec un identifiant
// de champ (qui porte toujours `0000` à cette position).
export const buildOptions = (
  fieldUniversalIdentifier: string,
  definitions: readonly OptionDefinition[],
) => {
  const [objectPrefix] = fieldUniversalIdentifier.split('-');
  const fieldSuffix = fieldUniversalIdentifier.slice(-4);

  return definitions.map((definition, index) => ({
    id: `${objectPrefix}-${fieldSuffix}-4000-8000-${(index + 1)
      .toString()
      .padStart(12, '0')}`,
    value: definition.value,
    label: definition.label,
    position: index,
    color: definition.color,
  }));
};
