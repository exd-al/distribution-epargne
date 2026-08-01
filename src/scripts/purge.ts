// Vide le workspace de tous ses enregistrements, ceux du seed de développement de Twenty
// comme ceux de la verticale, pour repartir d'une base propre avant une démonstration.
//
//   yarn purge -- --dry-run   # compte sans rien supprimer
//   yarn purge -- --yes       # exécute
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

import { coreFetch } from './twenty-core-client';
import { metadataFetch, requireEnv } from './twenty-metadata-client';

const NOM_WORKSPACE = 'Distribution Épargne';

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

// Des enfants vers les racines: détruire une entreprise avant ses contrats laisse des
// enregistrements orphelins ou fait échouer la mutation.
const OBJETS_A_VIDER = [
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
  'habilitation',
  'conventionDistribution',
  'contrat',
  'encoursMensuel',
  'produit',
  'opportunity',
  'person',
  'company',
  'dashboard',
  'workflowRun',
  'workflowAutomatedTrigger',
  'workflowVersion',
  'workflow',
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

const compter = async (
  coreUrl: string,
  apiKey: string,
  objet: Objet,
): Promise<number> => {
  const data = await coreFetch<Record<string, { totalCount: number }>>(
    coreUrl,
    apiKey,
    `{ ${objet.namePlural}(filter: {}) { totalCount } }`,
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
    const page = await coreFetch<
      Record<string, { edges: { node: { id: string } }[] }>
    >(
      coreUrl,
      apiKey,
      `{ ${objet.namePlural}(first: ${TAILLE_LOT}, filter: {}) { edges { node { id } } } }`,
    );

    const ids = page[objet.namePlural].edges.map((edge) => edge.node.id);

    if (ids.length === 0) {
      break;
    }

    await coreFetch(
      coreUrl,
      apiKey,
      `mutation Vider($ids: [UUID!]) {
        destroy${pascal(objet.namePlural)}(filter: { id: { in: $ids } }) { id }
      }`,
      { ids },
    );

    detruits += ids.length;
    process.stdout.write(`\r  ${objet.namePlural}: ${detruits}`);
  }

  if (detruits > 0) {
    process.stdout.write('\n');
  }

  return detruits;
};

const supprimerElementsDeDemo = async (metadataUrl: string, apiKey: string) => {
  const { getNavigationMenuItems } = await metadataFetch<{
    getNavigationMenuItems: {
      id: string;
      name: string | null;
      type: string;
      pageLayoutId: string | null;
    }[];
  }>(
    metadataUrl,
    apiKey,
    '{ getNavigationMenuItems { id name type pageLayoutId } }',
  );

  for (const item of getNavigationMenuItems) {
    if (item.type !== 'PAGE_LAYOUT') {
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

    await metadataFetch(
      metadataUrl,
      apiKey,
      'mutation SupprimerCommande($id: UUID!) { deleteCommandMenuItem(id: $id) { id } }',
      { id: commande.id },
    );
    console.log(`[purge] action de démonstration supprimée: ${commande.label}`);
  }
};

// La bannière "Reconnecter la boîte aux lettres" suit les comptes connectés du seed de
// développement, elle s'affiche sur tous les écrans tant qu'ils existent.
const supprimerComptesConnectes = async (
  metadataUrl: string,
  apiKey: string,
) => {
  const { connectedAccounts } = await metadataFetch<{
    connectedAccounts: { id: string; handle: string | null }[];
  }>(metadataUrl, apiKey, '{ connectedAccounts { id handle } }');

  for (const compte of connectedAccounts) {
    await metadataFetch(
      metadataUrl,
      apiKey,
      'mutation SupprimerCompte($id: UUID!) { deleteConnectedAccount(id: $id) { id } }',
      { id: compte.id },
    );
  }

  console.log(`[purge] ${connectedAccounts.length} compte(s) connecté(s) supprimé(s)`);
};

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

  const autres = membres.filter((membre) => membre.id !== compteConnexion.id);
  const conserves = [
    compteConnexion,
    ...autres.slice(0, MEMBRES_CONSERVES.length - 1),
  ];
  const idsConserves = new Set(conserves.map((membre) => membre.id));
  const aSupprimer = membres.filter((membre) => !idsConserves.has(membre.id));

  console.log(
    `[purge] membres: ${membres.length} présents, ${conserves.length} conservés, ${aSupprimer.length} à supprimer`,
  );

  if (dryRun) {
    return;
  }

  let supprimes = 0;

  for (const membre of aSupprimer) {
    await metadataFetch(
      metadataUrl,
      apiKey,
      `mutation SupprimerMembre($id: String!) {
        deleteUserFromWorkspace(workspaceMemberIdToDelete: $id)
      }`,
      { id: membre.id },
    );
    supprimes += 1;
    process.stdout.write(`\r  membres supprimés: ${supprimes}/${aSupprimer.length}`);
  }

  if (supprimes > 0) {
    process.stdout.write('\n');
  }

  // Le compte de connexion prend le premier nom de la liste, les suivants sont
  // distribués dans l'ordre: c'est ce qui rend le tirage des inspecteurs lisible.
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
    await supprimerComptesConnectes(metadataUrl, apiKey);
  }

  await elaguerMembres(coreUrl, metadataUrl, apiKey, dryRun);

  if (!dryRun) {
    await metadataFetch(
      metadataUrl,
      apiKey,
      `mutation RenommerWorkspace($input: UpdateWorkspaceInput!) {
        updateWorkspace(input: $input) { id displayName }
      }`,
      { input: { displayName: NOM_WORKSPACE } },
    );
    console.log(`[purge] workspace renommé: ${NOM_WORKSPACE}`);
  }

  console.log('[purge] terminé');
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
