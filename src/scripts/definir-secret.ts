// Pose la valeur d'une variable d'application marquée `isSecret`.
//
// Le manifeste porte bien une valeur par défaut pour ces variables, mais elle n'est pas
// injectée dans le runtime des fonctions: `process.env` reçoit une chaîne vide tant que
// personne n'a posé la valeur sur l'instance. C'est cohérent, un secret n'a rien à faire
// dans un dépôt, mais c'est un piège si on l'ignore: la route publique répond alors
// `non_autorise` à tout le monde sans que rien ne le signale.
//
//   ENV_FILE=.env.lab npx tsx src/scripts/definir-secret.ts SECRET_FORMULAIRE_PUBLIC 'valeur'

import { config } from 'dotenv';
config({ path: process.env.ENV_FILE ?? '.env.local' });

import { APPLICATION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

import { metadataFetch, requireEnv } from './twenty-metadata-client';

const main = async () => {
  const [cle, valeur] = process.argv.slice(2);

  if (!cle || valeur === undefined) {
    throw new Error(
      'Usage: definir-secret.ts <CLE> <valeur>. La valeur peut être vide pour révoquer.',
    );
  }

  const baseUrl = requireEnv('TWENTY_API_URL').replace(/\/$/, '');
  const metadataUrl = `${baseUrl}/metadata`;

  const applications = await metadataFetch<{
    findManyApplications: { id: string; universalIdentifier: string }[];
  }>(metadataUrl, requireEnv('TWENTY_API_KEY'), '{ findManyApplications { id universalIdentifier } }');

  const application = applications.findManyApplications.find(
    (candidate) =>
      candidate.universalIdentifier === APPLICATION_UNIVERSAL_IDENTIFIER,
  );

  if (!application) {
    throw new Error(
      "L'application n'est pas installée sur cette instance: lancez `twenty apply` d'abord.",
    );
  }

  await metadataFetch(
    metadataUrl,
    requireEnv('TWENTY_API_KEY'),
    `mutation Secret($key: String!, $value: String!, $applicationId: UUID!) {
      updateOneApplicationVariable(
        key: $key
        value: $value
        applicationId: $applicationId
      )
    }`,
    { key: cle, value: valeur, applicationId: application.id },
  );

  console.log(`[secret] ${cle} posée (${valeur.length} caractères)`);
};

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
