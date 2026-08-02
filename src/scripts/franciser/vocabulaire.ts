// Tables de francisation, données pures et sans entrée/sortie: elles sont le contrat entre
// ce dépôt et les métadonnées livrées par le serveur Twenty. Une montée de version amont
// peut renommer ou ajouter des entrées côté serveur; c'est le rôle du rapport de rendre
// visible l'écart entre ces tables et ce que le serveur expose réellement.

export const LOCALE = 'fr-FR';

export type ObjetFrancise = {
  labelSingular?: string;
  labelPlural?: string;
  fields?: Record<string, string>;
  vue?: string;
};

export type TraductionCommande = {
  label: string;
  shortLabel?: string;
};

// Le serveur traduit tout seul les libellés des objets standard une fois la langue réglée
// sur fr-FR: cette table ne couvre que ce que la traduction générique ne peut pas deviner
// (une entreprise est ici un cabinet, une personne un conseiller) et les vues standard,
// dont le gabarit "All {objectLabelPlural}" n'a pas de traduction française côté serveur.
export const OBJETS: Record<string, ObjetFrancise> = {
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

// Une vue standard non couverte par la table garde son nom de gabarit anglais. Le préfixe
// sert de détecteur: une vue "All ..." qui subsiste après ce script est une vue que la
// table a laissée en anglais, donc un signal de montée de version à traiter.
export const PREFIXE_VUE_ANGLAISE = /^All /;

// Actions du menu de commandes, stockées en base en anglais. Le serveur 2.25 ne les traduit
// pas, elles restent donc en anglais même une fois la langue réglée.
//
// La clé est le libellé anglais, et c'est volontaire faute de mieux: sur CommandMenuItem,
// `universalIdentifier` est null pour toutes les entrées standard et `engineComponentKey`
// n'est pas discriminant (NAVIGATION couvre à lui seul la quarantaine d'entrées "Go to X").
// Le libellé anglais est donc la seule jointure possible, et elle casse au moindre
// renommage amont: c'est exactement ce que le rapport compte et affiche.
//
// Les `${...}` sont interpolés au moment de l'affichage: il faut les conserver à l'identique
// dans la traduction, sauf à reformuler le libellé pour s'en passer entièrement.
//
// Les entrées de navigation ("Go to Cabinets", clé de composant NAVIGATION) sont
// volontairement absentes: l'API renvoie leur libellé déjà interpolé avec le nom courant de
// l'objet, si bien qu'aucune clé de table ne peut s'y accrocher, et qu'écrire une traduction
// figerait le libellé au nom du jour. Elles ressortent en "inconnues côté serveur" dans le
// rapport, et c'est le comportement attendu tant que le serveur ne les traduit pas lui-même.
export const COMMANDES: Record<string, TraductionCommande> = {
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

// Un second passage relit des libellés déjà traduits: sans cet index, chaque entrée
// francisée serait comptée comme une nouveauté amont.
// Les actions posées par l'application sont écrites en français dès le manifeste: sans
// cette liste elles gonfleraient le compteur de nouveautés amont, qui est le canari des
// montées de version et ne doit signaler que ce qui vient réellement de Twenty.
const LIBELLES_APPLICATION = [
  'Nouvelle demande',
  'Nouvelle sollicitation',
  'Déposer une pièce de conformité',
];

export const LIBELLES_TRADUITS = new Set([
  ...Object.values(COMMANDES).map((traduction) => traduction.label),
  ...LIBELLES_APPLICATION,
]);
