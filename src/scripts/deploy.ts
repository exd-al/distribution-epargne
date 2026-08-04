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

// Le nom du remote est dérivé de l'URL cible, et pas fixe. Réutiliser un même nom pour
// deux instances fait échouer `remote:add` en « Authentication failed »: la commande
// revalide l'entrée existante au lieu de la repointer, et le message ne dit pas que le
// conflit vient du nom. Un nom par cible supprime toute la classe de bugs.
const nomDeRemote = (url: string) =>
  `deploy-${url.replace(/^https?:\/\//, '').replace(/[^a-zA-Z0-9]+/g, '-')}`;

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

// Le serveur limite les opérations de développement d'application à 30 par 30 secondes,
// et chaque fichier du manifeste en consomme une. L'application en compte davantage, et le
// CLI les envoie toutes en parallèle: sur une instance distante, la latence suffit à faire
// refuser les dernières. Le compteur se vide après 60 secondes sans écriture, d'où l'attente
// avant chaque nouvelle tentative.
const ATTENTE_QUOTA_MS = 70_000;
const TENTATIVES_MANIFESTE = 4;

const dormir = (millisecondes: number) => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, millisecondes);
};

const runAvecReprise = (
  label: string,
  command: string,
  commandArgs: string[],
) => {
  for (let tentative = 1; ; tentative += 1) {
    try {
      run(label, command, commandArgs);

      return;
    } catch (error) {
      if (tentative >= TENTATIVES_MANIFESTE) {
        throw error;
      }

      console.log(
        `\n[deploy] ${label}: échec, nouvelle tentative dans ${ATTENTE_QUOTA_MS / 1000} s ` +
          `(${tentative}/${TENTATIVES_MANIFESTE - 1}). Si le message parle de "Limit reached", ` +
          "c'est le quota d'envoi de fichiers du serveur qui se recharge.",
      );

      dormir(ATTENTE_QUOTA_MS);
    }
  }
};

const main = () => {
  const baseUrl = requireEnv('TWENTY_API_URL').replace(/\/$/, '');
  const apiKey = requireEnv('TWENTY_API_KEY');

  const remoteName = nomDeRemote(baseUrl);

  console.log(`[deploy] cible: ${baseUrl} (${ENV_FILE}, remote ${remoteName})`);

  run('remote', 'npx', [
    'twenty',
    'remote:add',
    '--url',
    baseUrl,
    '--api-key',
    apiKey,
    '--as',
    remoteName,
  ]);

  // Sans --force, un plan comportant des suppressions attend une confirmation au clavier et
  // bloque un déploiement automatisé. C'est voulu: une suppression doit être un choix.
  runAvecReprise('manifeste', 'npx', [
    'twenty',
    '--remote',
    remoteName,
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
