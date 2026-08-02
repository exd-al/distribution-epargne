// Vide le workspace de tous ses enregistrements, ceux du seed de développement de Twenty
// comme ceux de la verticale, pour repartir d'une base propre avant une démonstration.
//
//   npm run purge -- --dry-run   # compte sans rien supprimer
//   npm run purge -- --yes       # exécute
//
// Le workspace n'est jamais supprimé: l'entrypoint de l'image twenty-app-dev rejoue
// `workspace:seed:dev` au démarrage si le workspace 20202020-1c25-... a disparu. On le
// vide, on garde son identifiant.
//
// Les métadonnées (objets, champs, vues, mises en page, rôles, application) ne sont pas
// touchées: seuls les enregistrements le sont, plus les quelques éléments d'interface
// laissés par le seed de développement.

import { config } from 'dotenv';
config({ path: process.env.ENV_FILE ?? '.env.local' });

import {
  PAGE_LAYOUT_ESPACE_CGP,
  PAGE_LAYOUT_PERFORMANCE,
  PAGE_LAYOUT_PILOTAGE,
  PAGE_LAYOUT_PILOTAGE_CGP,
} from 'src/constants/view-ids';

import { stableId } from './demo-data';
import { coreFetch } from './twenty-core-client';
import { metadataFetch, requireEnv } from './twenty-metadata-client';

// Compte de connexion de l'instance de développement, à conserver.
const EMAIL_CONNEXION = 'tim@apple.dev';

// Les membres conservés, triés par nom de famille. Le seed prend le dernier comme
// utilisateur partenaire et les autres comme inspecteurs régionaux: Vasseur ferme la
// liste, les six premiers couvrent les six régions commerciales.
const MEMBRES_CONSERVES = [
  { firstName: 'Camille', lastName: 'Boyer' },
  { firstName: 'Sophie', lastName: 'Delacroix' },
  { firstName: 'Julien', lastName: 'Ferrand' },
  { firstName: 'Antoine', lastName: 'Girard' },
  { firstName: 'Hélène', lastName: 'Marchand' },
  { firstName: 'Laure', lastName: 'Mercier' },
  { firstName: 'Nicolas', lastName: 'Reynaud' },
  { firstName: 'Kevin', lastName: 'Vasseur' },
] as const;

// Les tableaux de bord de l'application sont conservés: détruire un Dashboard emporte
// aussi la mise en page portée par le manifeste, qu'il faudrait resynchroniser.
const DASHBOARDS_APPLICATION = [
  'dashboard-pilotage',
  'dashboard-performance',
  'dashboard-cgp',
].map(stableId);

const FILTRE_DASHBOARDS_CONSERVES = `{ and: [${DASHBOARDS_APPLICATION.map(
  (id) => `{ id: { neq: "${id}" } }`,
).join(', ')}] }`;

// Les workflows d'abord: le seed de développement en laisse un actif sur la création
// de personne, qui créerait une entreprise fantôme pour chacun des 85 conseillers du
// prochain seed.
// Ensuite des enfants vers les racines. Les contraintes du schéma sont toutes en
// CASCADE ou SET NULL, l'ordre ne sert donc pas à éviter une erreur mais à ne pas
// laisser d'enregistrements orphelins.
const OBJETS_A_VIDER = [
  'workflow',
  'timelineActivity',
  'noteTarget',
  'taskTarget',
  'attachment',
  'note',
  'task',
  'messageParticipant',
  'messageChannelMessageAssociationMessageFolder',
  'messageChannelMessageAssociation',
  'message',
  'messageThread',
  'messageListMember',
  'messageList',
  'messageCampaign',
  'calendarEventParticipant',
  'calendarChannelEventAssociation',
  'calendarEvent',
  'callRecording',
  'blocklist',
  'participationCampagne',
  'campagneAnimation',
  'visite',
  'retrocession',
  'sollicitation',
  'demande',
  'habilitation',
  'conventionDistribution',
  'remunerationVariable',
  'objectif',
  'entretien',
  'contrat',
  'encoursMensuel',
  'produit',
  'opportunity',
  'clientFinal',
  'collaborateur',
  'agence',
  'person',
  'company',
  'dashboard',
] as const;

// Actions laissées dans le menu de commandes par les applications de démonstration.
const COMMANDES_DE_DEMO = [
  'Quick Lead',
  'Hello World',
  'Show Notification',
  'List Companies',
];

const TAILLE_LOT = 200;

type Objet = { nameSingular: string; namePlural: string };

const pascal = (nom: string) => `${nom[0].toUpperCase()}${nom.slice(1)}`;

const attendre = (millisecondes: number) =>
  new Promise((resolve) => setTimeout(resolve, millisecondes));

// Le serveur limite chaque clé d'API à 100 requêtes par minute. Vider 20 000
// enregistrements en dépasse largement le compte: on attend et on rejoue plutôt que
// d'abandonner l'objet en cours.
const avecReprise = async <T>(appel: () => Promise<T>): Promise<T> => {
  for (let tentative = 0; ; tentative += 1) {
    try {
      return await appel();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      if (!message.includes('Limit reached') || tentative >= 10) {
        throw error;
      }

      process.stdout.write(' (limite atteinte, pause 60s)');
      await attendre(60_000);
    }
  }
};

const compter = async (
  coreUrl: string,
  apiKey: string,
  objet: Objet,
): Promise<number> => {
  const data = await coreFetch<Record<string, { totalCount: number }>>(
    coreUrl,
    apiKey,
    `{ ${objet.namePlural}(filter: ${FILTRE_DASHBOARDS_CONSERVES}) { totalCount } }`,
  );

  return data[objet.namePlural].totalCount;
};

// On boucle par lots d'identifiants plutôt que de filtrer sur "tout": le serveur
// plafonne chaque requête à 200 enregistrements.
const viderObjet = async (
  coreUrl: string,
  apiKey: string,
  objet: Objet,
): Promise<number> => {
  let detruits = 0;

  for (;;) {
    const page = await avecReprise(() =>
      coreFetch<Record<string, { edges: { node: { id: string } }[] }>>(
        coreUrl,
        apiKey,
        `{ ${objet.namePlural}(first: ${TAILLE_LOT}, filter: {}) { edges { node { id } } } }`,
      ),
    );

    const ids = page[objet.namePlural].edges
      .map((edge) => edge.node.id)
      .filter((id) => !DASHBOARDS_APPLICATION.includes(id));

    if (ids.length === 0) {
      break;
    }

    await avecReprise(() =>
      coreFetch(
        coreUrl,
        apiKey,
        `mutation Vider($ids: [UUID!]) {
          destroy${pascal(objet.namePlural)}(filter: { id: { in: $ids } }) { id }
        }`,
        { ids },
      ),
    );

    detruits += ids.length;
    process.stdout.write(`\r  ${objet.namePlural}: ${detruits}`);
  }

  if (detruits > 0) {
    process.stdout.write('\n');
  }

  return detruits;
};

// Les mises en page portées par le manifeste. Détruire l'une d'elles emporterait aussi
// l'entrée de navigation et la page elle-même, qu'il faudrait resynchroniser: c'est ce qui
// a fait disparaître l'espace CGP au premier passage.
const PAGES_APPLICATION = [
  PAGE_LAYOUT_PILOTAGE,
  PAGE_LAYOUT_PERFORMANCE,
  PAGE_LAYOUT_PILOTAGE_CGP,
  PAGE_LAYOUT_ESPACE_CGP,
];

const supprimerElementsDeDemo = async (metadataUrl: string, apiKey: string) => {
  const { navigationMenuItems, getPageLayouts } = await metadataFetch<{
    navigationMenuItems: {
      id: string;
      name: string | null;
      type: string;
      pageLayoutId: string | null;
    }[];
    getPageLayouts: { id: string; universalIdentifier: string }[];
  }>(
    metadataUrl,
    apiKey,
    '{ navigationMenuItems { id name type pageLayoutId } getPageLayouts { id universalIdentifier } }',
  );

  const pagesConservees = new Set(
    getPageLayouts
      .filter((page) => PAGES_APPLICATION.includes(page.universalIdentifier))
      .map((page) => page.id),
  );

  for (const item of navigationMenuItems) {
    if (item.type !== 'PAGE_LAYOUT') {
      continue;
    }

    if (item.pageLayoutId && pagesConservees.has(item.pageLayoutId)) {
      continue;
    }

    await metadataFetch(
      metadataUrl,
      apiKey,
      'mutation SupprimerNav($id: UUID!) { deleteNavigationMenuItem(id: $id) { id } }',
      { id: item.id },
    );

    if (item.pageLayoutId) {
      await metadataFetch(
        metadataUrl,
        apiKey,
        'mutation SupprimerPage($id: String!) { destroyPageLayout(id: $id) }',
        { id: item.pageLayoutId },
      );
    }

    console.log(`[purge] page de démonstration supprimée: ${item.name}`);
  }

  const { commandMenuItems } = await metadataFetch<{
    commandMenuItems: { id: string; label: string }[];
  }>(metadataUrl, apiKey, '{ commandMenuItems { id label } }');

  for (const commande of commandMenuItems) {
    if (!COMMANDES_DE_DEMO.includes(commande.label)) {
      continue;
    }

    try {
      await metadataFetch(
        metadataUrl,
        apiKey,
        'mutation SupprimerCommande($id: UUID!) { deleteCommandMenuItem(id: $id) { id } }',
        { id: commande.id },
      );
      console.log(`[purge] action de démonstration supprimée: ${commande.label}`);
    } catch {
      // Les applications de démonstration déclarent plusieurs fois la même action,
      // la première suppression emporte les doublons.
    }
  }
};

// Les membres et les comptes connectés ne sont pas supprimables avec une clé d'API:
// `deleteUserFromWorkspace` et `deleteConnectedAccount` exigent une session
// utilisateur. Ce script renomme les membres conservés et signale ce qui reste à
// faire avec `src/scripts/purge-membres.sql`.
const elaguerMembres = async (
  coreUrl: string,
  metadataUrl: string,
  apiKey: string,
  dryRun: boolean,
): Promise<void> => {
  const membres: { id: string; userEmail: string }[] = [];
  let after: string | null = null;

  for (;;) {
    const pagination: string = after
      ? `first: ${TAILLE_LOT}, after: "${after}"`
      : `first: ${TAILLE_LOT}`;

    const page = await coreFetch<{
      workspaceMembers: {
        edges: { node: { id: string; userEmail: string }; cursor: string }[];
        pageInfo: { hasNextPage: boolean; endCursor: string | null };
      };
    }>(
      coreUrl,
      apiKey,
      `{ workspaceMembers(${pagination}) {
        edges { node { id userEmail } cursor }
        pageInfo { hasNextPage endCursor }
      } }`,
    );

    membres.push(...page.workspaceMembers.edges.map((edge) => edge.node));

    if (!page.workspaceMembers.pageInfo.hasNextPage) {
      break;
    }

    after = page.workspaceMembers.pageInfo.endCursor;
  }

  const compteConnexion = membres.find(
    (membre) => membre.userEmail === EMAIL_CONNEXION,
  );

  if (!compteConnexion) {
    throw new Error(
      `Membre ${EMAIL_CONNEXION} introuvable: refus d'élaguer, l'instance deviendrait inaccessible.`,
    );
  }

  console.log(`[purge] membres présents: ${membres.length}`);

  if (membres.length > MEMBRES_CONSERVES.length) {
    console.warn(
      `[purge] ${membres.length - MEMBRES_CONSERVES.length} membre(s) du seed de ` +
        'développement restent à supprimer, ce que la clé API ne permet pas. ' +
        'Lancez src/scripts/purge-membres.sql (voir README), puis relancez ce script.',
    );

    return;
  }

  if (dryRun) {
    return;
  }

  const conserves = [
    compteConnexion,
    ...membres
      .filter((membre) => membre.id !== compteConnexion.id)
      .sort((gauche, droite) => gauche.userEmail.localeCompare(droite.userEmail)),
  ];

  // Le compte de connexion prend le premier nom de la liste, les suivants sont
  // distribués dans l'ordre. Le dernier nom, Vasseur, ferme le tri par nom de famille
  // du seed: c'est lui qui joue le partenaire CGP, jamais le compte de connexion.
  for (const [index, membre] of conserves.entries()) {
    const identite = MEMBRES_CONSERVES[index];

    await metadataFetch(
      metadataUrl,
      apiKey,
      `mutation RenommerMembre($input: UpdateWorkspaceMemberSettingsInput!) {
        updateWorkspaceMemberSettings(input: $input)
      }`,
      {
        input: {
          workspaceMemberId: membre.id,
          update: { name: identite },
        },
      },
    );
  }

  console.log(
    `[purge] ${conserves.length} membre(s) renommé(s): ${MEMBRES_CONSERVES.map(
      (identite) => `${identite.firstName} ${identite.lastName}`,
    ).join(', ')}`,
  );
};

const main = async () => {
  const dryRun = process.argv.includes('--dry-run');
  const confirme = process.argv.includes('--yes');

  if (!dryRun && !confirme) {
    console.error(
      'Ce script détruit tous les enregistrements du workspace. Relancez avec --dry-run pour voir, ou --yes pour exécuter.',
    );
    process.exit(1);
  }

  const baseUrl = requireEnv('TWENTY_API_URL').replace(/\/$/, '');
  const apiKey = requireEnv('TWENTY_API_KEY');
  const coreUrl = `${baseUrl}/graphql`;
  const metadataUrl = `${baseUrl}/metadata`;

  console.log(`[purge] cible: ${baseUrl}${dryRun ? ' (simulation)' : ''}`);

  const { objects } = await metadataFetch<{
    objects: { edges: { node: Objet }[] };
  }>(
    metadataUrl,
    apiKey,
    '{ objects(paging:{first:200}) { edges { node { nameSingular namePlural } } } }',
  );

  const objetParNom = new Map(
    objects.edges.map(({ node }) => [node.nameSingular, node]),
  );

  let total = 0;

  for (const nom of OBJETS_A_VIDER) {
    const objet = objetParNom.get(nom);

    if (!objet) {
      console.warn(`[purge] objet "${nom}" absent du workspace, ignoré`);
      continue;
    }

    try {
      if (dryRun) {
        const nombre = await compter(coreUrl, apiKey, objet);

        if (nombre > 0) {
          console.log(`  ${objet.namePlural}: ${nombre}`);
        }

        total += nombre;
        continue;
      }

      total += await viderObjet(coreUrl, apiKey, objet);
    } catch (error) {
      console.warn(
        `[purge] échec sur "${objet.namePlural}": ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  console.log(
    `[purge] ${total} enregistrement(s) ${dryRun ? 'à détruire' : 'détruits'}`,
  );

  if (!dryRun) {
    await supprimerElementsDeDemo(metadataUrl, apiKey);
  }

  await elaguerMembres(coreUrl, metadataUrl, apiKey, dryRun);

  console.log('[purge] terminé');
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
