// Outil de réparation et de diagnostic du cloisonnement, plus le chemin nominal: depuis
// le SDK 2.25, les prédicats voyagent dans le manifeste et sont posés par `npm run deploy`.
//
//   npm run rls:configure
//
// Deux usages restent. Reposer les prédicats sur une instance dont on soupçonne que la
// métadonnée a divergé du manifeste. Et surtout savoir si la fonction est activée: c'est
// le seul appel qui échoue explicitement quand la licence Enterprise manque, là où le
// chemin manifeste, lui, accepte les prédicats sans rien dire.
//
// Le prédicat est toujours de la forme "le champ relation X vaut le membre courant":
// operand IS, value nulle, et workspaceMemberFieldMetadataId qui injecte l'utilisateur
// connecté au moment de la requête.

import { config } from 'dotenv';
config({ path: process.env.ENV_FILE ?? '.env.local' });

import { ROLE_INSPECTEUR_LABEL } from 'src/roles/inspecteur-regional.role';
import { ROLE_PARTENAIRE_LABEL } from 'src/roles/partenaire-cgp.role';

import {
  fetchObjectIdsByName,
  findFieldByName,
  metadataFetch,
  requireEnv,
} from './twenty-metadata-client';

// [objet, champ pivot] par rôle.
const CLOISONNEMENT_INSPECTEUR = [
  ['company', 'inspecteurRegional'],
  ['visite', 'inspecteur'],
  ['contrat', 'inspecteur'],
  ['encoursMensuel', 'inspecteur'],
] as const;

const CLOISONNEMENT_PARTENAIRE = [
  ['company', 'partenaireUser'],
  ['contrat', 'partenaireUser'],
  ['encoursMensuel', 'partenaireUser'],
] as const;

const UPSERT_PREDICATES = `
  mutation UpsertPredicates($input: UpsertRowLevelPermissionPredicatesInput!) {
    upsertRowLevelPermissionPredicates(input: $input) {
      predicates {
        id
        fieldMetadataId
        objectMetadataId
        operand
        workspaceMemberFieldMetadataId
      }
    }
  }
`;

const main = async () => {
  const baseUrl = requireEnv('TWENTY_API_URL').replace(/\/$/, '');
  const apiKey = requireEnv('TWENTY_API_KEY');
  const metadataUrl = `${baseUrl}/metadata`;

  console.log(`[rls] cible: ${metadataUrl}`);

  const objectIdByName = await fetchObjectIdsByName(metadataUrl, apiKey);

  const workspaceMemberObjectId = objectIdByName.get('workspaceMember');

  if (!workspaceMemberObjectId) {
    throw new Error("L'objet workspaceMember est introuvable.");
  }

  const workspaceMemberIdFieldId = await findFieldByName(
    metadataUrl,
    apiKey,
    workspaceMemberObjectId,
    'workspaceMember',
    'id',
  );

  const rolesData = await metadataFetch<{
    getRoles: { id: string; label: string }[];
  }>(metadataUrl, apiKey, '{ getRoles { id label } }');

  const findRole = (label: string) => {
    const role = rolesData.getRoles.find((item) => item.label === label);

    if (!role) {
      const available = rolesData.getRoles
        .map((item) => item.label)
        .join(', ');
      throw new Error(
        `Rôle "${label}" introuvable. Rôles disponibles: ${available}. L'application est-elle installée ?`,
      );
    }

    return role;
  };

  const applyPredicates = async (
    roleLabel: string,
    cloisonnement: readonly (readonly [string, string])[],
  ) => {
    const role = findRole(roleLabel);
    console.log(`[rls] rôle ${roleLabel} (${role.id})`);

    for (const [objectName, pivotFieldName] of cloisonnement) {
      const objectMetadataId = objectIdByName.get(objectName);

      if (!objectMetadataId) {
        throw new Error(`Objet "${objectName}" introuvable dans le workspace.`);
      }

      const fieldMetadataId = await findFieldByName(
        metadataUrl,
        apiKey,
        objectMetadataId,
        objectName,
        pivotFieldName,
      );

      await metadataFetch(metadataUrl, apiKey, UPSERT_PREDICATES, {
        input: {
          roleId: role.id,
          objectMetadataId,
          predicates: [
            {
              fieldMetadataId,
              operand: 'IS',
              workspaceMemberFieldMetadataId: workspaceMemberIdFieldId,
            },
          ],
          predicateGroups: [],
        },
      });

      console.log(`  ${objectName}.${pivotFieldName} = membre courant`);
    }
  };

  await applyPredicates(ROLE_INSPECTEUR_LABEL, CLOISONNEMENT_INSPECTEUR);
  await applyPredicates(ROLE_PARTENAIRE_LABEL, CLOISONNEMENT_PARTENAIRE);

  console.log('[rls] terminé');
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
