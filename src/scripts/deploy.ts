// Déploiement complet de l'application sur une instance Twenty.
//
//   npm run deploy                          # cible ENV_FILE, défaut .env.local
//   ENV_FILE=.env.prod npm run deploy
//   npm run deploy -- --force               # autorise les suppressions du plan
//
// Le manifeste transporte désormais les prédicats de cloisonnement, mais toujours pas la
// langue ni le vocabulaire métier: ce sont des métadonnées standard appartenant au
// serveur, qu'aucun manifeste ne peut atteindre. D'où cette seconde étape, idempotente
// comme la première: rejouer ce script ne produit ni doublon ni changement.
//
// Le seed et la purge n'en font volontairement pas partie: l'un écrit 50 cabinets fictifs,
// l'autre vide le workspace. Ni l'un ni l'autre n'a sa place sur une instance de production.

import { spawnSync } from 'node:child_process';

import { config } from 'dotenv';

const ENV_FILE = process.env.ENV_FILE ?? '.env.local';

config({ path: ENV_FILE });

const REMOTE_NAME = 'deploy';

const args = process.argv.slice(2);
const force = args.includes('--force');

const requireEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} manquant dans ${ENV_FILE}`);
  }

  return value;
};

const run = (label: string, command: string, commandArgs: string[]) => {
  console.log(`\n=== ${label} ===`);

  const result = spawnSync(command, commandArgs, {
    stdio: 'inherit',
    env: { ...process.env, ENV_FILE },
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`${label}: échec (code ${result.status})`);
  }
};

const main = () => {
  const baseUrl = requireEnv('TWENTY_API_URL').replace(/\/$/, '');
  const apiKey = requireEnv('TWENTY_API_KEY');

  console.log(`[deploy] cible: ${baseUrl} (${ENV_FILE})`);

  run('remote', 'npx', [
    'twenty',
    'remote:add',
    '--url',
    baseUrl,
    '--api-key',
    apiKey,
    '--as',
    REMOTE_NAME,
  ]);

  // Sans --force, un plan comportant des suppressions attend une confirmation au clavier et
  // bloque un déploiement automatisé. C'est voulu: une suppression doit être un choix.
  run('manifeste', 'npx', [
    'twenty',
    '--remote',
    REMOTE_NAME,
    'apply',
    '.',
    ...(force ? ['--force'] : []),
  ]);

  run('francisation', 'npx', ['tsx', 'src/scripts/franciser.ts']);

  // Le manifeste pose les prédicats sans jamais signaler qu'ils resteront inertes faute
  // de licence. Ce contrôle est le seul endroit du déploiement qui le dit.
  run('cloisonnement', 'npx', ['tsx', 'src/scripts/verifier-cloisonnement.ts']);

  console.log(
    '\n[deploy] terminé. Redémarrer le conteneur serveur si les actions du menu de commandes ' +
      "s'affichent encore en anglais: elles sont mises en cache au démarrage.",
  );
};

try {
  main();
} catch (error) {
  console.error(`\n[deploy] ${(error as Error).message}`);
  process.exit(1);
}
