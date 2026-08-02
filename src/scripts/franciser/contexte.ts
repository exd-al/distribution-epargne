// Contexte partagé par les étapes et primitives d'accès au serveur tolérantes à l'absence.

import { metadataFetch } from '../twenty-metadata-client';
import { creerEssayer, type NomEtape, type Rapport } from './rapport';

export type Contexte = {
  urlBase: string;
  urlMetadata: string;
  urlGraphql: string;
  cleApi: string;
  dryRun: boolean;
  rapport: Rapport;
};

export type Variante = {
  query: string;
  variables?: Record<string, unknown>;
};

// Essaie les variantes dans l'ordre et retient la première qui répond. Sert à interroger un
// champ utile quand il existe (la locale d'un membre, la clé de composant d'une commande)
// sans que sa disparition amont ne fasse échouer toute la requête.
export const interrogerAvecRepli = async <T>(
  url: string,
  cleApi: string,
  variantes: Variante[],
): Promise<T> => {
  let derniereErreur: unknown = new Error('aucune variante de requête fournie');

  for (const variante of variantes) {
    try {
      return await metadataFetch<T>(
        url,
        cleApi,
        variante.query,
        variante.variables,
      );
    } catch (erreur) {
      derniereErreur = erreur;
    }
  }

  throw derniereErreur;
};

// Retourne true si la mutation est passée, ou si elle a seulement été simulée. En dry-run
// aucune requête n'est émise: c'est ce qui permet d'auditer une nouvelle version serveur
// sans rien y écrire.
export const muter = async (
  contexte: Contexte,
  etape: NomEtape,
  libelle: string,
  query: string,
  variables: Record<string, unknown>,
): Promise<boolean> => {
  if (contexte.dryRun) {
    return true;
  }

  const essayer = creerEssayer(contexte.rapport, etape);

  const resultat = await essayer(libelle, async () => {
    await metadataFetch(contexte.urlMetadata, contexte.cleApi, query, variables);

    return true;
  });

  return resultat === true;
};
