# Distribution Épargne

Vertical métier packagé pour l'animation d'un réseau de distribution d'assurance vie et
d'épargne retraite: cabinets CGP partenaires, conventions, conformité, collecte, campagnes.

Le produit est volontairement générique (aucune marque n'y figure), seul le jeu de
démonstration est aux couleurs d'un assureur mutualiste distribuant via des CGP.

## Ce que l'application apporte

| Brique | Contenu |
|---|---|
| Modèle | 12 objets métier + extensions du cabinet, du conseiller et de l'opportunité |
| Réseaux | Cabinets CGP partenaires **et** réseau de conseillers salariés, sur une base commune |
| Restitution | 18 vues, un tableau de bord, deux fiches complètes, onglet Distribution sur la fiche cabinet |
| Volumétrie | 50 cabinets et 18 agences, 1 333 contrats, 1 134 lignes d'encours sur 18 mois |
| Cloisonnement | 6 rôles, prédicats portés par le manifeste, par portefeuille, agence ou région |
| Automatisation | 3 crons, 7 déclencheurs de base |
| IA | Agent d'animation réseau (synthèse de visite, préparation de rendez-vous) |
| Intégration | Route `POST /s/flux-encours` pour le flux mensuel du SI de gestion |

## Modèle de données

`company` porte le cabinet CGP (numéro ORIAS, segment, région, statut d'activité,
encours, collecte YTD, inspecteur régional, utilisateur partenaire). `person` porte les
conseillers, `opportunity` les opportunités de collecte.

Objets propres à l'application:

- **Convention de distribution** — contrat cadre, gammes autorisées, rétrocession, échéance
- **Habilitation** — ORIAS, RC Pro, formation DDA, LCB-FT, avec date d'expiration
- **Produit** — référentiel des contrats distribués
- **Contrat** — production, prime, encours, part UC, mode de gestion
- **Encours mensuel** — table de faits alimentée par le SI, source de tous les agrégats
- **Campagne d'animation** et **Participation** — actions collectives et leur ROI à 90 jours
- **Visite** — compte rendu commercial et prochaine action

## Réseau salarié

Le vertical couvre deux réseaux de distribution sur une base commune. Les cabinets CGP
sont des partenaires indépendants animés par des inspecteurs; les conseillers salariés
traitent en direct avec des épargnants.

- **Agence** — point de vente, clé de rattachement des salariés et des clients
- **Collaborateur** — fiche du salarié, avec sa fonction, son agence et son manager
- **Client** — l'épargnant suivi en direct, distinct du conseiller d'un cabinet
- **Entretien** — le rendez-vous client et son compte rendu, distinct de la visite

Contrats, encours et opportunités restent des objets **communs aux deux réseaux**,
distingués par `canalDistribution` et `typePipeline`. C'est ce qui permet au tableau de
bord de pilotage de les couvrir tous les deux sans refonte, et de comparer les canaux.

Deux choix de modèle méritent d'être connus, parce qu'ils conditionnent le
fonctionnement sans licence Enterprise.

**Le client est un objet dédié, pas une personne.** L'objet standard `person` porte déjà
le conseiller chez un cabinet CGP, dont l'inspecteur et le partenaire ont besoin. Avec un
objet unique, séparer les épargnants des contacts cabinet ne serait exprimable que par un
prédicat ligne à ligne, donc seulement sous licence. Avec deux objets, c'est une
permission d'objet, qui est gratuite. **Le mur entre les deux réseaux tient donc sans
licence**, et le cloisonnement ligne à ligne ne sert plus qu'à séparer les conseillers
entre eux. Même raisonnement pour l'entretien face à la visite.

**Le collaborateur est un objet, pas une extension du membre du workspace.**
L'organigramme doit exister en entier alors que tous les salariés n'ont pas de siège, et
un membre ne peut porter qu'un seul rôle. La fiche collaborateur est la source de vérité,
le membre du workspace n'en est que la projection pour le cloisonnement, entretenue par
`sync-collaborateur-utilisateur`.

### Périmètres

Trois codes sont recopiés sur chaque enregistrement cloisonné: `codeAgence`,
`matriculeConseiller` et `regionCommerciale`. Ce ne sont pas des commodités d'affichage:
un prédicat compare un champ de l'enregistrement à une valeur portée par l'utilisateur
connecté et **ne sait pas traverser une relation**. L'organigramme doit donc être projeté
sur chaque ligne. C'est aussi ce qui permet à un directeur régional de couvrir plusieurs
régions sans remonter la hiérarchie: il porte la liste de ses régions, chaque ligne porte
la sienne, et un prédicat dont la valeur est une liste se comporte en appartenance.

Les codes sont posés à l'ingestion, par un déclencheur `objet.*` à chaque écriture, et
rattrapés chaque nuit par `reconcilier-perimetres` pour ce que les déclencheurs ne voient
pas (imports en masse, écritures directes par API).

**Limite connue.** Un directeur régional couvrant plusieurs régions n'est pas exprimable
depuis la fiche collaborateur, qui n'en porte qu'une: la synchronisation ramènerait son
périmètre à cette seule région. Le cas se règle aujourd'hui à la main sur le membre, et
proprement en passant `regionCommerciale` du collaborateur en multi-select.

### Objectifs et rémunération variable

`objectif` porte la cible **et** le réalisé, par conseiller, agence, région ou réseau.
Twenty n'ayant ni champ formule ni rollup, un taux d'atteinte calculé à l'affichage ne
remonterait dans aucun agrégat, aucun tri, aucun kanban et aucune alerte: il est donc
matérialisé chaque nuit par `recalcul-objectifs`, avec l'écart et le statut.

Les cibles sont saisies, jamais calculées. Le réalisé, lui, dépend du niveau:

| Niveau | Source du réalisé |
|---|---|
| Conseiller | ses contrats, à leur date d'effet |
| Agence, région, réseau | la table d'encours mensuels |

Cette asymétrie n'est pas un choix esthétique: la table d'encours est alimentée par le SI
de gestion au grain de l'agence et du mois, sans matricule. La production individuelle
n'y existe pas. Et un objectif portant sur l'encours prend la dernière photo de la
période, pas la somme des mois: un stock ne s'additionne pas.

La rémunération variable est un objet distinct, parce que son cycle de vie l'est aussi
(simulée, validée par les ressources humaines, payée) et qu'une part validée ne doit
jamais être recalculée sous peine de réécrire un montant déjà communiqué. Le seuil de
déclenchement et le plafond sont des variables d'application, réglables sans redéploiement.
Le responsable d'agence voit le taux d'atteinte de son équipe mais pas les montants, par
permission de champ.

**Limite connue.** Un filtre de widget n'est pas exprimable depuis le manifeste en
SDK 2.25: le serveur refuse d'y résoudre un identifiant universel de champ. Or un objectif
de conseiller, celui de son agence et celui de sa région portent la même production. Le
tableau de bord ne peut donc pas isoler un niveau, et s'en tient au comparatif entre
niveaux, ce qui reste juste. Le détail par agence et par conseiller passe par les vues,
qui acceptent des filtres.

## Fiche cabinet

Les champs applicatifs sont injectés dans le panneau latéral standard, et un onglet
**Distribution** est ajouté à la mise en page standard du cabinet
(`src/page-layouts/cabinet-distribution.page-layout-tab.ts`) avec un bloc par relation:
contrats, encours mensuels, conventions, habilitations, visites, participations.

Sans cet onglet, les objets rattachés au cabinet existent en base et dans leurs vues,
mais ne sont visibles nulle part depuis la fiche. L'ordre des blocs à l'intérieur de
l'onglet n'est pas exprimable dans le manifeste en SDK 2.25: il se règle dans
l'interface et n'est pas rejoué à la réinstallation.

## Installation

La version de `twenty-sdk` doit correspondre à celle du serveur. Un décalage se
manifeste par des dizaines d'erreurs `NOT_AVAILABLE` sur des champs système au moment
de la synchronisation, pas par un message de version.

```bash
npm install
cp .env.example .env.local # renseigner TWENTY_API_URL et TWENTY_API_KEY
                           # (Paramètres -> MCP & APIs -> API -> Create API key)

npm run deploy             # manifeste + francisation + contrôle du cloisonnement
npm run seed               # jeu de démonstration, jamais en production
```

`npm run deploy` enchaîne les trois étapes du déploiement et n'en oublie aucune:

| Étape | Ce qu'elle pose |
|---|---|
| `twenty apply .` | Le manifeste: objets, champs, index, vues, rôles et leurs prédicats de cloisonnement, mises en page, crons, agent |
| `franciser` | Langue, vocabulaire métier, noms des vues standard, menu de commandes |
| `verifier-cloisonnement` | Ne pose rien: vérifie que les prédicats sont réellement actifs |

Les deux premières sont idempotentes: rejouer `npm run deploy` ne produit ni doublon ni
changement. C'est aussi le test qui valide une montée de version.

```bash
ENV_FILE=.env.prod npm run deploy   # cibler une autre instance
npm run deploy -- --force           # autoriser les suppressions du plan
```

Sans `--force`, un plan comportant des suppressions attend une confirmation au clavier.
C'est volontaire: une suppression d'objet ou de champ doit être un choix, pas un effet de
bord d'un déploiement automatisé.

`deploy` installe l'application, `demo:reset` (voir Remise à blanc) reconstruit les
données. Le premier a sa place en production, le second jamais.

Pour un serveur jetable: `npx twenty docker:start` lance une instance complète sur
le port 2020. Pour une instance durable, voir le dépôt `distribution-epargne-infra`.

Le seed affecte les inspecteurs régionaux et l'utilisateur partenaire parmi les membres
existants du workspace, et affiche en fin d'exécution le cabinet rattaché au portail
partenaire. Assignez ensuite les rôles dans Paramètres → Membres.

## Rapport à l'amont

L'application ne modifie aucun fichier du core de Twenty et ne dépend d'aucun chemin du
monorepo: elle se pose sur une instance par API, par-dessus l'image officielle
`twentycrm/twenty` utilisée telle quelle. Une montée de version de Twenty n'a donc rien à
écraser, et ce dépôt se versionne à son propre rythme.

Le seul couplage est la version: `engines.twenty` déclare la version serveur attendue, et
`twenty-sdk` / `twenty-client-sdk` doivent être alignés sur le même minor. La procédure de
montée de version est décrite dans le dépôt `distribution-epargne-infra`.

Si un besoin futur imposait de toucher au core, l'ordre de préférence est strict, et on ne
descend d'un cran que si le précédent est réellement impossible: réglages de workspace et
variables d'environnement, puis application SDK, puis overlay Docker au-dessus de l'image
officielle, et en tout dernier recours un fork avec une branche rebasée sur chaque tag amont.

## Ce que le manifeste ne transporte pas

Chacun de ces points est une régression silencieuse possible après une montée de version.
Les deux premiers sont rejoués par `npm run deploy`, les autres sont à vérifier à la main.

- **Langue et vocabulaire métier** — la langue est un réglage *par utilisateur*: rejouer
  aussi après chaque ajout de membre au workspace, pas seulement après un upgrade
- **Noms des vues standard** — le gabarit `All {objectLabelPlural}` n'a pas de traduction
  française côté serveur
- **Ordre des blocs de l'onglet Distribution** — non exprimable dans le manifeste en
  SDK 2.25, réglé dans l'interface, non rejoué à la réinstallation
- **Actions du menu de commandes** — mises en cache par le serveur: redémarrer le conteneur
  après le premier passage de `franciser`, sinon les boutons restent en anglais
- **Locale du processus serveur** — `LC_ALL` sur les conteneurs `server` et `worker`, sinon
  l'axe du graphique de collecte affiche « January 2026 »
- **Membres et nom du workspace** — posés par `src/scripts/purge-membres.sql`, en SQL parce
  que les mutations correspondantes refusent une clé applicative
- **Attribution des rôles aux membres** — manuelle, dans Paramètres → Membres

## Interface en français

L'application est écrite en français, mais l'interface qui l'entoure ne l'est pas par
défaut. `npm run franciser` s'en charge:

- règle la langue sur `fr-FR` pour tous les membres du workspace, ce qui bascule
  l'interface et les libellés des objets standard traduits par le serveur
- renomme ce que la traduction générique ne peut pas deviner: une entreprise est ici
  un cabinet, une personne un conseiller
- renomme les vues standard, dont le gabarit `All {objectLabelPlural}` n'a pas de
  traduction française côté serveur
- traduit les actions du menu de commandes, stockées en base en anglais

Le script est idempotent. À relancer après chaque réinstallation et après chaque ajout
de membre: la langue est un réglage par utilisateur, pas par workspace.

**Les actions du menu de commandes sont mises en cache par le serveur.** Après le
premier passage, redémarrer le serveur (`docker restart twenty-app-dev`), sinon les
boutons de la fiche restent en anglais.

**Les libellés de dates des graphiques dépendent de la locale du processus serveur**,
pas de celle de l'utilisateur (`toLocaleString(undefined, ...)` côté serveur). Sans
réglage, l'axe du graphique de collecte affiche « January 2026 ». Démarrer le
conteneur avec `LC_ALL=fr-FR` corrige le point.

Résidus connus, non corrigeables depuis l'application: quelques libellés d'accessibilité
du panneau de navigation restent en anglais dans la version 2.25 du serveur.

## Remise à blanc

Le conteneur `twenty-app-dev` applique au premier démarrage le jeu de développement de
Twenty: 649 entreprises, 1285 personnes, 1800 notes, 1800 tâches, 1005 membres, une page
« Star History » et un compte de messagerie qui affiche une bannière de reconnexion sur
tous les écrans. Rien de tout cela n'a sa place dans une démonstration.

```bash
docker exec -i twenty-app-dev sh -c \
  'PGPASSWORD=twenty psql -U twenty -d default -h localhost' \
  < src/scripts/purge-membres.sql   # une seule fois

npm run demo:reset                  # purge + seed + francisation
```

`npm run purge` vide le workspace de tous ses enregistrements, ceux du seed de
développement comme ceux de la verticale, puis `npm run seed` reconstruit le jeu de
démonstration. Les métadonnées ne sont pas touchées: l'application reste installée, les
identifiants de vues des URLs de DEMO.md restent valides. `--dry-run` compte sans rien
supprimer, et le script refuse de tourner sans `--yes`.

Le workspace n'est jamais supprimé. L'entrypoint de l'image rejoue
`workspace:seed:dev` au démarrage si le workspace `20202020-1c25-...` a disparu:
détruire la base ou le workspace ferait revenir les données de développement au
redémarrage suivant.

Deux opérations passent par SQL plutôt que par l'API, parce que les mutations
correspondantes exigent une session utilisateur et refusent une clé applicative: la
suppression des membres et des comptes connectés, et le renommage du workspace. C'est
l'objet de `src/scripts/purge-membres.sql`, qui conserve huit membres (le compte de
connexion, six inspecteurs régionaux, un partenaire CGP), que `npm run purge` renomme
ensuite en français.

Après la purge, penser à `npm run rls:configure` (les prédicats ne sont pas affectés,
mais l'instance peut avoir été réinstallée entre temps) et à relancer les deux crons
pour recalculer les statuts d'activité et les alertes de conformité. Sur une instance
neuve, `npm run deploy` avant `npm run demo:reset` couvre le manifeste et les prédicats.

## Jeu de démonstration

Entièrement fictif et déterministe: deux exécutions produisent exactement les mêmes
enregistrements, et rejouer le seed met à jour au lieu de dupliquer.

50 cabinets sur 6 régions, 85 conseillers, 8 produits, 50 conventions, 185 habilitations,
340 contrats, 810 lignes d'encours sur 18 mois, 12 campagnes, 100 participations,
195 visites avec comptes rendus rédigés, 49 opportunités.

Le seed ne supprime pas les enregistrements qu'il ne génère plus: après un changement
de générateur qui réduit le périmètre, purger les enregistrements devenus orphelins.

Les données sont volontairement contrastées: distribution de Pareto sur les encours,
saisonnalité de décembre, une quinzaine de cabinets dormants ou en décollecte, et un
tiers des échéances de conformité qui tombent dans les 60 jours.

## Flux du SI de gestion

Le CRM ne remplace pas le SI: il consomme une extraction mensuelle par cabinet,
rapprochée sur le numéro ORIAS.

```bash
npm run flux                    # mois en cours
npm run flux -- --mois 2026-06  # un mois précis
```

Le script poste sur `POST /s/flux-encours`. Le corps attendu:

```json
{
  "lignes": [
    {
      "numeroOrias": "11000000",
      "mois": "2026-06-01",
      "codeProduit": "AV-PGA",
      "collecteBrute": 128000,
      "rachats": 41000,
      "encoursFinMois": 20124000
    }
  ]
}
```

Rejouer le même mois met à jour les lignes existantes, ce qui permet de recevoir des
corrections a posteriori. Les numéros ORIAS inconnus sont renvoyés dans la réponse
plutôt qu'ignorés silencieusement.

## Cloisonnement

Les prédicats de cloisonnement voyagent dans le manifeste depuis le SDK 2.25: ils sont
versionnés avec le code et reposés à chaque installation, sans script à ne pas oublier.

**Limite connue, et son piège.** Le cloisonnement ligne à ligne reste une fonction Twenty
Enterprise. Sans licence, un utilisateur voit toutes les lignes des objets auxquels son
rôle donne accès. Ce qui est trompeur, c'est la façon dont ça se manifeste: le chemin
manifeste **accepte les prédicats sans la moindre erreur**. `twenty apply` annonce leur
création, un second plan ne signale plus rien, et pourtant `getRoles` n'en retourne aucun.

D'où le contrôle final de `npm run deploy`:

```bash
npm run cloisonnement:verifier
```

Il compare les prédicats déclarés par l'application à ceux réellement exposés par
l'instance, et signale tout membre porteur d'un rôle cloisonné dont le code de périmètre
est vide. Ce second cas est le même piège une strate plus bas: un prédicat dont la valeur
côté membre est absente, vide, ou contient une option inconnue du champ ciblé n'est pas
rejeté par le serveur, il est **retiré**. Le mode de défaillance du cloisonnement est
ouvert, jamais fermé.

`npm run rls:configure` reste utile comme diagnostic: c'est le seul appel qui échoue
explicitement, avec `Row level permission predicate feature is disabled`, quand la licence
manque.

- **Direction commerciale** — vue consolidée, aucun cloisonnement
- **Inspecteur régional** — ne voit que les cabinets dont il est l'inspecteur, et leurs
  contrats, encours et visites
- **Partenaire CGP** — portail en lecture seule limité à son propre cabinet, ses contrats
  et ses encours. Visites, campagnes, conventions et conformité restent internes

## Scénario de démonstration

1. **Dashboard Pilotage** (Dashboards → Pilotage de la distribution) — collecte brute,
   rachats, collecte nette, courbe mensuelle, répartition par région et par famille de
   produit
2. **Cycle de vie du réseau** — kanban des cabinets, agrégation de la collecte par colonne
3. **Cabinets à relancer** — les dormants et les décollectes, triés par ancienneté du contact
4. **Fiche cabinet** — encours, contrats, conformité, historique des visites
5. **Agent IA** — sur un compte rendu de visite: synthèse, niveau de risque, prochaine action
6. **Échéances de conformité** — le registre ORIAS/RC Pro/DDA et ses alertes
7. **Bascule de rôle** — se reconnecter en inspecteur puis en partenaire CGP
8. **Flux SI** — lancer `npm run flux` et rafraîchir le dashboard

## Hors périmètre du POC

Connexion réelle au SI de gestion, reprise de données, hébergement de production,
conformité DORA et contractualisation de la sous-traitance.
