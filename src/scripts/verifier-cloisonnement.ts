// Contrôle que le cloisonnement annoncé par l'application est bien celui qui s'applique.
//
//   npm run cloisonnement:verifier
//   npm run cloisonnement:verifier -- --strict   # sort en 1 à la moindre anomalie
//
// Deux angles morts justifient ce script, tous deux silencieux en production.
//
// 1. Sans licence Enterprise, le serveur ACCEPTE les prédicats déclarés dans le manifeste:
//    `twenty apply` annonce leur création, un second plan ne signale plus rien, et
//    pourtant `getRoles` n'en retourne aucun. Rien dans le déploiement ne le dit.
//
// 2. Un prédicat comparant un champ de l'enregistrement à un code porté par le membre
//    connecté est simplement RETIRÉ quand ce code est vide ou contient une option inconnue
//    du champ ciblé. Le filtre disparaît et l'utilisateur voit tout le workspace. Le mode
//    de défaillance est donc ouvert, et un membre mal paramétré est indétectable à l'usage.

import { config } from 'dotenv';
config({ path: process.env.ENV_FILE ?? '.env.local' });

import conseillerSalarie from 'src/roles/conseiller-salarie.role';
import directeurRegional from 'src/roles/directeur-regional.role';
import directionCommerciale from 'src/roles/direction-commerciale.role';
import inspecteurRegional from 'src/roles/inspecteur-regional.role';
import partenaireCgp from 'src/roles/partenaire-cgp.role';
import responsableAgence from 'src/roles/responsable-agence.role';

import { coreFetch } from './twenty-core-client';
import { metadataFetch, requireEnv } from './twenty-metadata-client';

// `defineRole` renvoie le résultat de sa validation, pas la configuration: c'est dans
// `.config` que se trouve ce que le manifeste transportera.
const ROLES_DE_L_APPLICATION = [
  directionCommerciale,
  inspecteurRegional,
  partenaireCgp,
  directeurRegional,
  responsableAgence,
  conseillerSalarie,
].map((resultat) => resultat.config);

// Le champ `id` du membre: un prédicat qui le vise est toujours résolu, donc jamais
// concerné par l'angle mort n° 2. Les autres champs sont des codes de périmètre.
const CHAMP_ID_MEMBRE = 'd77dff76-dcfd-52a3-b352-832898b28b9d';

type RoleServeur = {
  id: string;
  label: string;
  workspaceMembers: { id: string; name?: { firstName?: string; lastName?: string } }[];
  rowLevelPermissionPredicates: {
    id: string;
    workspaceMemberFieldMetadataId: string | null;
  }[];
};

type MembreServeur = {
  id: string;
  name?: { firstName?: string; lastName?: string } | null;
  perimetreRegions?: string[] | null;
  codeAgence?: string | null;
  matriculeCollaborateur?: string | null;
};

const nomMembre = (membre: { name?: { firstName?: string; lastName?: string } | null }) =>
  [membre.name?.firstName, membre.name?.lastName].filter(Boolean).join(' ') ||
  'sans nom';

const main = async () => {
  const baseUrl = requireEnv('TWENTY_API_URL').replace(/\/$/, '');
  const apiKey = requireEnv('TWENTY_API_KEY');
  const metadataUrl = `${baseUrl}/metadata`;

  console.log(`[cloisonnement] cible: ${baseUrl}`);

  const anomalies: string[] = [];

  const { getRoles } = await metadataFetch<{ getRoles: RoleServeur[] }>(
    metadataUrl,
    apiKey,
    `{
      getRoles {
        id
        label
        workspaceMembers { id name { firstName lastName } }
        rowLevelPermissionPredicates { id workspaceMemberFieldMetadataId }
      }
    }`,
  );

  const rolesServeurParLibelle = new Map(
    getRoles.map((role) => [role.label, role]),
  );

  const attendus = ROLES_DE_L_APPLICATION.reduce(
    (total, role) => total + (role.rowLevelPermissionPredicates?.length ?? 0),
    0,
  );
  const observes = ROLES_DE_L_APPLICATION.reduce(
    (total, role) =>
      total +
      (rolesServeurParLibelle.get(role.label)?.rowLevelPermissionPredicates
        .length ?? 0),
    0,
  );

  console.log(
    `[cloisonnement] ${observes}/${attendus} prédicat(s) actifs sur l'instance`,
  );

  if (attendus > 0 && observes === 0) {
    anomalies.push(
      "Aucun prédicat actif alors que l'application en déclare: la fonction de " +
        "cloisonnement ligne à ligne est désactivée sur cette instance (licence Twenty " +
        "Enterprise absente). Chaque utilisateur voit toutes les lignes des objets " +
        'auxquels son rôle donne accès. `npm run rls:configure` le confirme en échouant.',
    );
  } else if (observes < attendus) {
    anomalies.push(
      `${attendus - observes} prédicat(s) déclarés ne sont pas posés sur l'instance. ` +
        'Rejouer `npm run deploy`.',
    );
  }

  // Les rôles cloisonnés par un code de périmètre exigent que chaque porteur ait ce code
  // renseigné. Le contrôle se fait sur les prédicats réellement posés, pas sur une liste
  // en dur: il reste juste au fur et à mesure que des rôles sont ajoutés.
  const rolesParCode = getRoles.filter((role) =>
    role.rowLevelPermissionPredicates.some(
      (predicat) =>
        predicat.workspaceMemberFieldMetadataId !== null &&
        predicat.workspaceMemberFieldMetadataId !== CHAMP_ID_MEMBRE,
    ),
  );

  if (rolesParCode.length > 0) {
    const { workspaceMembers } = await coreFetch<{
      workspaceMembers: { edges: { node: MembreServeur }[] };
    }>(
      baseUrl,
      apiKey,
      `{
        workspaceMembers(first: 200) {
          edges {
            node {
              id
              name { firstName lastName }
              perimetreRegions
              codeAgence
              matriculeCollaborateur
            }
          }
        }
      }`,
    );

    const membreParId = new Map(
      workspaceMembers.edges.map(({ node }) => [node.id, node]),
    );

    for (const role of rolesParCode) {
      for (const cible of role.workspaceMembers) {
        const membre = membreParId.get(cible.id);

        if (!membre) {
          continue;
        }

        const perimetreVide =
          (membre.perimetreRegions ?? []).length === 0 &&
          !membre.codeAgence &&
          !membre.matriculeCollaborateur;

        if (perimetreVide) {
          anomalies.push(
            `${nomMembre(membre)} porte le rôle "${role.label}" sans aucun code de ` +
              'périmètre: ses prédicats sont retirés et cet utilisateur voit tout.',
          );
        }
      }
    }
  }

  if (anomalies.length === 0) {
    console.log('[cloisonnement] aucune anomalie');
    return;
  }

  console.log(`\n[cloisonnement] ${anomalies.length} anomalie(s):`);

  for (const anomalie of anomalies) {
    console.log(`  - ${anomalie}`);
  }

  if (process.argv.includes('--strict')) {
    process.exit(1);
  }
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
