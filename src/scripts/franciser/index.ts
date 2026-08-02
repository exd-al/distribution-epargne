// Passe l'instance en français: langue des membres, vocabulaire métier sur les objets
// standard, noms des vues standard et actions du menu de commandes.
//
//   npm run franciser
//   npm run franciser -- --dry-run   # n'écrit rien, produit le rapport complet
//   npm run franciser -- --strict    # sort en 1 sur régression (usage CI)
//
// Ce script mute des métadonnées qui appartiennent au serveur, en se raccrochant à des
// libellés anglais faute de clés stables. Il ne peut donc pas être fiable par construction,
// seulement observable: chaque opération est isolée, aucun échec n'est propagé, et le
// rapport final chiffre l'écart entre les tables du dépôt et ce que le serveur expose.
// Une montée de version de Twenty se lit dans les compteurs "inconnues côté serveur" et
// "sans cible", pas dans un plantage.
//
// Idempotent, à relancer après chaque (ré)installation et après chaque ajout de membre au
// workspace: la langue est un réglage par utilisateur.

import { config } from 'dotenv';

config({ path: process.env.ENV_FILE ?? '.env.local' });

import { requireEnv } from '../twenty-metadata-client';
import { franciserCommandes } from './commandes';
import { type Contexte } from './contexte';
import { franciserLangue } from './langue';
import { franciserObjets } from './objets';
import { creerRapport, messageErreur } from './rapport';
import { franciserVues } from './vues';

export type Options = {
  dryRun: boolean;
  strict: boolean;
};

export const analyserArguments = (arguments_: string[]): Options => {
  const connus = ['--dry-run', '--strict'];

  for (const argument of arguments_) {
    if (!connus.includes(argument)) {
      console.warn(`[fr] argument ignoré: ${argument}`);
    }
  }

  return {
    dryRun: arguments_.includes('--dry-run'),
    strict: arguments_.includes('--strict'),
  };
};

export const executer = async (arguments_: string[]): Promise<number> => {
  const options = analyserArguments(arguments_);
  const rapport = creerRapport(options.dryRun);

  const urlBase = requireEnv('TWENTY_API_URL').replace(/\/$/, '');

  const contexte: Contexte = {
    urlBase,
    urlMetadata: `${urlBase}/metadata`,
    urlGraphql: `${urlBase}/graphql`,
    cleApi: requireEnv('TWENTY_API_KEY'),
    dryRun: options.dryRun,
    rapport,
  };

  console.log(
    `[fr] cible: ${urlBase}${options.dryRun ? ' (dry-run, aucune écriture)' : ''}`,
  );

  await franciserLangue(contexte);
  await franciserObjets(contexte);
  await franciserVues(contexte);
  await franciserCommandes(contexte);

  rapport.rendre();

  if (options.strict && rapport.aDesRegressions()) {
    console.error(
      '[fr] --strict: le serveur a bougé sous les tables de francisation (échec, cible ' +
        'disparue ou étape sautée)',
    );

    return 1;
  }

  return 0;
};

executer(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((erreur) => {
    // Seule la configuration manquante arrive ici: les étapes, elles, ne propagent rien.
    console.error(`[fr] ${messageErreur(erreur)}`);
    process.exitCode = 1;
  });
