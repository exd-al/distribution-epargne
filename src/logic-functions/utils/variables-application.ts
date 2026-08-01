// Les variables d'application déclarées dans application-config.ts sont injectées dans
// l'environnement de la fonction, toujours sous forme de chaîne quel que soit leur type.
export const nombreDepuisVariable = (nom: string, defaut: number): number => {
  const brut = process.env[nom];

  if (brut === undefined || brut === '') {
    return defaut;
  }

  const valeur = Number(brut);

  return Number.isFinite(valeur) ? valeur : defaut;
};
