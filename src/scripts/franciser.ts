// Passe l'instance en français: langue des utilisateurs, vocabulaire métier sur les
// objets standard, et noms des vues standard.
//
//   npm run franciser
//
// Le serveur traduit tout seul les libellés des objets standard une fois la langue
// réglée sur fr-FR: ce script ne renomme que ce que la traduction générique ne peut
// pas deviner (une entreprise est ici un cabinet, une personne un conseiller) et les
// vues standard, dont le gabarit "All {objectLabelPlural}" n'a pas de traduction
// française côté serveur.
//
// Idempotent, à relancer après chaque (ré)installation et après chaque ajout de
// membre au workspace: la langue est un réglage par utilisateur.

import { config } from 'dotenv';
config({ path: process.env.ENV_FILE ?? '.env.local' });

import { metadataFetch, requireEnv } from './twenty-metadata-client';

const LOCALE = 'fr-FR';

type ObjetFrancise = {
  labelSingular?: string;
  labelPlural?: string;
  fields?: Record<string, string>;
  vue?: string;
};

const OBJETS: Record<string, ObjetFrancise> = {
  company: {
    labelSingular: 'Cabinet',
    labelPlural: 'Cabinets',
    fields: {
      people: 'Conseillers',
      accountOwner: 'Responsable de compte',
    },
    vue: 'Tous les cabinets',
  },
  person: {
    labelSingular: 'Conseiller',
    labelPlural: 'Conseillers',
    fields: {
      company: 'Cabinet',
      pointOfContactForOpportunities: 'Opportunités suivies',
    },
    vue: 'Tous les conseillers',
  },
  opportunity: {
    fields: {
      company: 'Cabinet',
    },
    vue: 'Toutes les opportunités',
  },
  task: { vue: 'Toutes les tâches' },
  note: { vue: 'Toutes les notes' },
  dashboard: { vue: 'Tous les tableaux de bord' },
  workflow: { vue: 'Tous les workflows' },
};

// Actions du menu de commandes, stockées en base en anglais. Le serveur 2.25 ne les
// traduit pas, elles restent donc en anglais même une fois la langue réglée.
// Les `${...}` sont interpolés au moment de l'affichage: il faut les conserver.
const COMMANDES: Record<string, { label: string; shortLabel?: string }> = {
  'Go to ${navigateToObjectMetadataItem.labelPlural}': {
    label: 'Ouvrir ${navigateToObjectMetadataItem.labelPlural}',
  },
  'Create new ${capitalize(objectMetadataItem.labelSingular)}': {
    label: 'Créer ${capitalize(objectMetadataItem.labelSingular)}',
    shortLabel: 'Créer',
  },
  'Navigate to next ${capitalize(objectMetadataItem.labelSingular)}': {
    label: 'Suivant',
  },
  'Navigate to previous ${capitalize(objectMetadataItem.labelSingular)}': {
    label: 'Précédent',
  },
  'Delete ${capitalize(objectMetadataLabel)}': {
    label: 'Supprimer ${capitalize(objectMetadataLabel)}',
    shortLabel: 'Supprimer',
  },
  'Restore ${capitalize(objectMetadataLabel)}': {
    label: 'Restaurer ${capitalize(objectMetadataLabel)}',
    shortLabel: 'Restaurer',
  },
  'Permanently destroy ${capitalize(objectMetadataLabel)}': {
    label: 'Supprimer définitivement ${capitalize(objectMetadataLabel)}',
    shortLabel: 'Détruire',
  },
  'Export ${capitalize(objectMetadataLabel)}': {
    label: 'Exporter ${capitalize(objectMetadataLabel)}',
    shortLabel: 'Exporter',
  },
  'Update ${capitalize(objectMetadataItem.labelPlural)}': {
    label: 'Modifier ${capitalize(objectMetadataItem.labelPlural)}',
    shortLabel: 'Modifier',
  },
  'Merge ${capitalize(objectMetadataItem.labelPlural)}': {
    label: 'Fusionner ${capitalize(objectMetadataItem.labelPlural)}',
    shortLabel: 'Fusionner',
  },
  'Import ${capitalize(objectMetadataItem.labelPlural)}': {
    label: 'Importer ${capitalize(objectMetadataItem.labelPlural)}',
    shortLabel: 'Importer',
  },
  'See deleted ${capitalize(objectMetadataItem.labelPlural)}': {
    label: 'Voir la corbeille',
    shortLabel: 'Corbeille',
  },
  'Hide deleted ${capitalize(objectMetadataItem.labelPlural)}': {
    label: 'Masquer la corbeille',
    shortLabel: 'Masquer',
  },
  'Add to Favorites': { label: 'Ajouter aux favoris' },
  'Remove from Favorites': { label: 'Retirer des favoris' },
  'Export to PDF': { label: 'Exporter en PDF', shortLabel: 'Exporter' },
  'Export View': { label: 'Exporter la vue', shortLabel: 'Exporter' },
  'Create View': { label: 'Créer une vue', shortLabel: 'Créer une vue' },
  'Edit Layout': {
    label: 'Modifier la mise en page',
    shortLabel: 'Mise en page',
  },
  'Edit Dashboard': {
    label: 'Modifier le tableau de bord',
    shortLabel: 'Modifier',
  },
  'Save Dashboard': {
    label: 'Enregistrer le tableau de bord',
    shortLabel: 'Enregistrer',
  },
  'Cancel Edition': { label: "Annuler l'édition", shortLabel: 'Annuler' },
  'Duplicate Dashboard': {
    label: 'Dupliquer le tableau de bord',
    shortLabel: 'Dupliquer',
  },
  Search: { label: 'Rechercher', shortLabel: 'Rechercher' },
  'Ask AI': { label: "Demander à l'IA", shortLabel: 'IA' },
  'View Previous AI Chats': {
    label: 'Conversations précédentes',
    shortLabel: 'Conversations',
  },
  Reply: { label: 'Répondre', shortLabel: 'Répondre' },
  'Compose Email': { label: 'Rédiger un email', shortLabel: 'Rédiger' },
  'Send Email': { label: 'Envoyer un email', shortLabel: 'Envoyer' },
  'Send Test Email': { label: 'Envoyer un email de test', shortLabel: 'Test' },
  'Compose Campaign': { label: 'Rédiger une campagne', shortLabel: 'Campagne' },
  'Create new Campaign': {
    label: 'Créer une campagne',
    shortLabel: 'Nouvelle campagne',
  },
  'Send Campaign': { label: 'Envoyer la campagne', shortLabel: 'Envoyer' },
  'Activate Workflow': { label: 'Activer le workflow', shortLabel: 'Activer' },
  'Deactivate Workflow': {
    label: 'Désactiver le workflow',
    shortLabel: 'Désactiver',
  },
  'Test Workflow': { label: 'Tester le workflow', shortLabel: 'Tester' },
  'Duplicate Workflow': {
    label: 'Dupliquer le workflow',
    shortLabel: 'Dupliquer',
  },
  'Tidy up Workflow': { label: 'Réorganiser le workflow', shortLabel: 'Ranger' },
  'Discard Draft': { label: 'Abandonner le brouillon', shortLabel: 'Abandonner' },
  'Use as Draft': { label: 'Utiliser comme brouillon', shortLabel: 'Brouillon' },
  'Add a Node': { label: 'Ajouter une étape', shortLabel: 'Ajouter' },
  'See Active Version': {
    label: 'Voir la version active',
    shortLabel: 'Version active',
  },
  'See Version': { label: 'Voir la version', shortLabel: 'Version' },
  'See Versions History': {
    label: 'Historique des versions',
    shortLabel: 'Versions',
  },
  'See Runs': { label: 'Voir les exécutions', shortLabel: 'Exécutions' },
  'See Workflow': { label: 'Voir le workflow', shortLabel: 'Workflow' },
  Stop: { label: 'Arrêter', shortLabel: 'Arrêter' },
  Retry: { label: 'Relancer', shortLabel: 'Relancer' },
  'Go to Settings': { label: 'Ouvrir les paramètres', shortLabel: 'Paramètres' },
  'Go to Experience Settings': {
    label: 'Paramètres: expérience',
    shortLabel: 'Expérience',
  },
  'Go to Accounts Settings': {
    label: 'Paramètres: comptes',
    shortLabel: 'Comptes',
  },
  'Go to Emails Settings': {
    label: 'Paramètres: emails',
    shortLabel: 'Emails',
  },
  'Go to Calendars Settings': {
    label: 'Paramètres: agendas',
    shortLabel: 'Agendas',
  },
  'Go to General Settings': {
    label: 'Paramètres: général',
    shortLabel: 'Général',
  },
  'Go to Data Model Settings': {
    label: 'Paramètres: modèle de données',
    shortLabel: 'Modèle de données',
  },
  'Go to Members Settings': {
    label: 'Paramètres: membres',
    shortLabel: 'Membres',
  },
  'Go to Roles Settings': { label: 'Paramètres: rôles', shortLabel: 'Rôles' },
  'Go to Domains Settings': {
    label: 'Paramètres: domaines',
    shortLabel: 'Domaines',
  },
  'Go to Billing Settings': {
    label: 'Paramètres: facturation',
    shortLabel: 'Facturation',
  },
  'Go to MCP & APIs Settings': {
    label: 'Paramètres: MCP et API',
    shortLabel: 'MCP et API',
  },
  'Go to Apps Settings': {
    label: 'Paramètres: applications',
    shortLabel: 'Applications',
  },
  'Go to AI Settings': { label: 'Paramètres: IA', shortLabel: 'IA' },
  'Go to Security Settings': {
    label: 'Paramètres: sécurité',
    shortLabel: 'Sécurité',
  },
  'Go to Admin Panel Settings': {
    label: "Paramètres: panneau d'administration",
    shortLabel: 'Administration',
  },
  'Go to Community Settings': {
    label: 'Paramètres: communauté',
    shortLabel: 'Communauté',
  },
};

type ObjectNode = {
  id: string;
  nameSingular: string;
  labelSingular: string;
  labelPlural: string;
};

type FieldNode = { id: string; name: string; label: string };

const franciserLangue = async (baseUrl: string, apiKey: string) => {
  const membres = await metadataFetch<{
    workspaceMembers: { edges: { node: { id: string } }[] };
  }>(
    `${baseUrl}/graphql`,
    apiKey,
    '{ workspaceMembers(first: 200) { edges { node { id } } } }',
  );

  for (const { node } of membres.workspaceMembers.edges) {
    await metadataFetch(
      `${baseUrl}/metadata`,
      apiKey,
      `mutation Langue($input: UpdateWorkspaceMemberSettingsInput!) {
        updateWorkspaceMemberSettings(input: $input)
      }`,
      { input: { workspaceMemberId: node.id, update: { locale: LOCALE } } },
    );
  }

  console.log(
    `[fr] langue ${LOCALE} appliquée à ${membres.workspaceMembers.edges.length} membre(s)`,
  );
};

const franciserObjets = async (metadataUrl: string, apiKey: string) => {
  const { objects } = await metadataFetch<{
    objects: { edges: { node: ObjectNode }[] };
  }>(
    metadataUrl,
    apiKey,
    '{ objects(paging:{first:200}) { edges { node { id nameSingular labelSingular labelPlural } } } }',
  );

  const objetParNom = new Map(
    objects.edges.map(({ node }) => [node.nameSingular, node]),
  );

  for (const [nom, francisation] of Object.entries(OBJETS)) {
    const objet = objetParNom.get(nom);

    if (!objet) {
      console.warn(`[fr] objet "${nom}" introuvable, ignoré`);
      continue;
    }

    const aRenommer =
      (francisation.labelSingular &&
        francisation.labelSingular !== objet.labelSingular) ||
      (francisation.labelPlural &&
        francisation.labelPlural !== objet.labelPlural);

    if (aRenommer) {
      await metadataFetch(
        metadataUrl,
        apiKey,
        `mutation RenommerObjet($input: UpdateOneObjectInput!) {
          updateOneObject(input: $input) { id }
        }`,
        {
          input: {
            id: objet.id,
            update: {
              labelSingular: francisation.labelSingular,
              labelPlural: francisation.labelPlural,
            },
          },
        },
      );
      console.log(`[fr] ${nom} -> ${francisation.labelPlural}`);
    }

    await franciserChamps(metadataUrl, apiKey, objet, francisation.fields);
  }
};

const franciserChamps = async (
  metadataUrl: string,
  apiKey: string,
  objet: ObjectNode,
  libelles: Record<string, string> | undefined,
) => {
  if (!libelles) {
    return;
  }

  const { object } = await metadataFetch<{
    object: { fields: { edges: { node: FieldNode }[] } };
  }>(
    metadataUrl,
    apiKey,
    `{ object(id: "${objet.id}") { fields(paging:{first:200}) { edges { node { id name label } } } } }`,
  );

  const champParNom = new Map(
    object.fields.edges.map(({ node }) => [node.name, node]),
  );

  for (const [nom, label] of Object.entries(libelles)) {
    const champ = champParNom.get(nom);

    if (!champ || champ.label === label) {
      continue;
    }

    await metadataFetch(
      metadataUrl,
      apiKey,
      `mutation RenommerChamp($input: UpdateOneFieldMetadataInput!) {
        updateOneField(input: $input) { id }
      }`,
      { input: { id: champ.id, update: { label } } },
    );
    console.log(`[fr] ${objet.nameSingular}.${nom} -> ${label}`);
  }
};

const franciserVues = async (metadataUrl: string, apiKey: string) => {
  const { objects } = await metadataFetch<{
    objects: { edges: { node: { id: string; nameSingular: string } }[] };
  }>(
    metadataUrl,
    apiKey,
    '{ objects(paging:{first:200}) { edges { node { id nameSingular } } } }',
  );

  const nomParObjetId = new Map(
    objects.edges.map(({ node }) => [node.id, node.nameSingular]),
  );

  const { getViews } = await metadataFetch<{
    getViews: {
      id: string;
      name: string;
      key: string | null;
      objectMetadataId: string;
    }[];
  }>(metadataUrl, apiKey, '{ getViews { id name key objectMetadataId } }');

  for (const vue of getViews) {
    if (vue.key !== 'INDEX') {
      continue;
    }

    const nomObjet = nomParObjetId.get(vue.objectMetadataId);
    const attendu = nomObjet ? OBJETS[nomObjet]?.vue : undefined;

    if (!attendu || vue.name === attendu) {
      continue;
    }

    await metadataFetch(
      metadataUrl,
      apiKey,
      `mutation RenommerVue($id: String!, $input: UpdateViewInput!) {
        updateView(id: $id, input: $input) { id }
      }`,
      { id: vue.id, input: { id: vue.id, name: attendu } },
    );
    console.log(`[fr] vue ${nomObjet} -> ${attendu}`);
  }
};

const franciserCommandes = async (metadataUrl: string, apiKey: string) => {
  const { commandMenuItems } = await metadataFetch<{
    commandMenuItems: { id: string; label: string; shortLabel: string | null }[];
  }>(metadataUrl, apiKey, '{ commandMenuItems { id label shortLabel } }');

  let compte = 0;

  for (const commande of commandMenuItems) {
    const traduction = COMMANDES[commande.label];

    if (!traduction) {
      continue;
    }

    await metadataFetch(
      metadataUrl,
      apiKey,
      `mutation RenommerCommande($input: UpdateCommandMenuItemInput!) {
        updateCommandMenuItem(input: $input) { id }
      }`,
      {
        input: {
          id: commande.id,
          label: traduction.label,
          ...(traduction.shortLabel
            ? { shortLabel: traduction.shortLabel }
            : {}),
        },
      },
    );
    compte += 1;
  }

  console.log(`[fr] ${compte} action(s) du menu de commandes traduite(s)`);
};

const main = async () => {
  const baseUrl = requireEnv('TWENTY_API_URL').replace(/\/$/, '');
  const apiKey = requireEnv('TWENTY_API_KEY');
  const metadataUrl = `${baseUrl}/metadata`;

  console.log(`[fr] cible: ${baseUrl}`);

  await franciserLangue(baseUrl, apiKey);
  await franciserObjets(metadataUrl, apiKey);
  await franciserVues(metadataUrl, apiKey);
  await franciserCommandes(metadataUrl, apiKey);

  console.log('[fr] terminé');
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
