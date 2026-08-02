# Distribution Épargne

Vertical métier packagé pour l'animation d'un réseau de distribution d'assurance vie et
d'épargne retraite: cabinets CGP partenaires, conventions, conformité, collecte, campagnes.

Le produit est volontairement générique (aucune marque n'y figure), seul le jeu de
démonstration est aux couleurs d'un assureur mutualiste distribuant via des CGP.

## Ce que l'application apporte

| Brique | Contenu |
|---|---|
| Modèle | 17 objets métier + extensions du cabinet, du conseiller et de l'opportunité |
| Réseaux | Cabinets CGP partenaires **et** réseau de conseillers salariés, sur une base commune |
| Self-service | Formulaires publics de dépôt, espace CGP, circuit d'instruction, conformité déclarative |
| Restitution | 31 vues, 3 tableaux de bord, 4 composants front, deux fiches complètes |
| Volumétrie | 50 cabinets et 18 agences, 2 508 contrats, 1 134 lignes d'encours et 810 rétrocessions |
| Cloisonnement | 7 rôles, 47 prédicats portés par le manifeste, par portefeuille, agence, région ou cabinet |
| Automatisation | 6 traitements nocturnes, 14 déclencheurs de base |
| IA | Agent d'animation réseau (synthèse de visite, préparation de rendez-vous) |
| Intégration | 4 routes HTTP: flux d'encours et de rétrocessions du SI, dépôts publics |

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
- **Demande** — parcours d'entrée du distributeur, un seul objet discriminé par
  `typeDemande` (agrément, convention, habilitation produit, modification, résiliation)
- **Sollicitation** — le flux courant de la relation cabinet, avec son SLA
- **Rétrocession** — table de faits mensuelle des commissions, symétrique de l'encours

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

## Self-service CGP

Deux chemins, séparés par une seule chose: la possession d'un siège dans le workspace.

**Sans siège**, pour les prospects et la longue traîne: deux routes HTTP non
authentifiées, `POST /s/demandes-publiques` et `POST /s/sollicitations-publiques`. Une
route publique **ne peut pas** être authentifiée: `isAuthRequired: true` n'accepte qu'un
JWT de session utilisateur, jamais une clé d'API, et un formulaire anonyme n'en a aucune.
Le seul contrôle disponible est un secret partagé transmis en en-tête `x-secret-formulaire`
et comparé en tête de handler.

Ce secret est une variable d'application `isSecret`, et **sa valeur du manifeste n'est pas
injectée dans le runtime**: `process.env` reçoit une chaîne vide tant que personne ne l'a
posée sur l'instance. C'est cohérent (un secret n'a rien à faire dans un dépôt) mais c'est
un piège: la route répond alors `non_autorise` à tout le monde. D'où:

```bash
npm run secret -- SECRET_FORMULAIRE_PUBLIC 'valeur-longue-et-aleatoire'
```

La demande **ne crée pas de cabinet**. Elle porte `raisonSociale`, `numeroOrias` et le
payload d'origine en `donneesBrutes`; le rapprochement avec une `company` existante se fait
sur le numéro ORIAS, et la `company` n'est créée qu'à la validation. L'idempotence passe par
une référence dérivée de la charge utile, protégée par un index unique: rejouer le même
formulaire renvoie la même référence sans créer de doublon.

**Limite à annoncer, pas à contourner:** aucun chemin d'upload de fichier non authentifié
n'existe dans Twenty. Le formulaire public collecte des métadonnées et au mieux un lien.
Ne pas promettre le dépôt de l'attestation ORIAS depuis le formulaire public.

**Avec siège**, pour les cabinets qui font l'essentiel de la collecte: le rôle Partenaire
CGP passe en écriture sur les demandes, les sollicitations, les habilitations et les
inscriptions aux campagnes. Une page autonome « Espace CGP » présente la synthèse du
cabinet connecté, et trois formulaires front pré-remplissent le rattachement depuis la
session: un CGP ne choisit jamais son cabinet.

### Circuit d'instruction

`demande.created` déclenche l'affectation à l'inspecteur de la région, **à condition qu'il
soit identifiable sans ambiguïté**. Deux inspecteurs sur la même région, ou aucun, laissent
la demande non affectée: choisir au hasard produirait une affectation fausse mais crédible,
qu'aucune vue ne distingue d'une affectation voulue. La demande non affectée reste visible
de l'inspecteur de sa région, grâce au groupe OR de son rôle.

Le passage à `VALIDEE` crée la `company` si elle n'existe pas, puis la convention ou
l'habilitation selon `typeDemande`, et renseigne `conventionIssue` / `habilitationIssue`.
Le traitement est rejouable: si la relation est déjà posée, il ne fait rien.

### Conformité déclarative

Pas d'objet `documentConformite`: un document de conformité **est** l'habilitation, avec sa
pièce (`fichier`), son circuit (`statutValidation`), son déposant et sa date de dépôt.

La pièce est un champ `FILES` porté par la ligne, jamais un `attachment`: les permissions
de l'objet standard `attachment` sont globales et un prédicat ne remonte pas jusqu'à
l'enregistrement cible, donc ouvrir son écriture à un CGP lui ouvrirait toutes les pièces
du workspace. Un champ `FILES` hérite au contraire du cloisonnement de sa ligne.

À J-60 d'une expiration, `alerte-conformite` ouvre en plus une sollicitation de relance
adressée au cabinet, dédoublonnée tant qu'une relance ouverte existe pour la même pièce.

### Sollicitations et rétrocessions

Une sollicitation porte son échéance de SLA, réglée par `SLA_SOLLICITATION_HEURES`; le cron
`suivi-sla-sollicitations` marque `horsSla` sur celles qui l'ont dépassée sans être
résolues. Les rétrocessions arrivent par `POST /s/flux-retrocessions`, symétrique du flux
d'encours, avec un index unique sur (cabinet, mois, produit) pour que le SI puisse corriger
un mois déjà transmis.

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
npm run secret -- SECRET_FORMULAIRE_PUBLIC 'valeur-longue-et-aleatoire'
npm run seed               # jeu de démonstration, jamais en production
```

`npm run secret` n'est pas optionnel si les formulaires publics sont exposés: la valeur du
manifeste n'est pas injectée dans le runtime pour une variable `isSecret`, et les deux
routes de dépôt refusent tout le monde tant qu'elle n'est pas posée.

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

Le seed répartit les membres existants du workspace entre les rôles de démonstration:
inspecteurs régionaux (avec leurs régions de périmètre), directeur régional, responsable
d'agence, conseiller salarié et utilisateur partenaire. Il affiche en fin d'exécution les
périmètres posés et le cabinet rattaché à l'espace CGP. Assignez ensuite les rôles dans
Paramètres → Membres: cette attribution-là ne passe pas par le manifeste.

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
- **Valeur des variables `isSecret`** — jamais injectée depuis le manifeste, à poser sur
  chaque instance par `npm run secret` (voir Self-service CGP)
- **Filtres de widgets de tableau de bord** — non résolvables depuis un manifeste en
  SDK 2.25: le serveur refuse d'y traduire un identifiant universel de champ. Les tableaux
  de bord ne portent que des widgets groupés; les filtres vivent dans les vues
- **Vue interne d'un widget `FIELDS`** — le serveur matérialise une vue cachée et en stocke
  l'identifiant dans la configuration du widget, que le manifeste ne peut pas connaître.
  Deux widgets de fiche rejouent donc un diff cosmétique à chaque `apply`, sans destruction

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

Réseau CGP: 50 cabinets sur 6 régions, 85 conseillers, 8 produits, 50 conventions,
185 habilitations, 340 contrats, 810 lignes d'encours sur 18 mois, 12 campagnes,
100 participations, 195 visites avec comptes rendus rédigés, 49 opportunités.

Réseau salarié: 18 agences, 114 collaborateurs, 900 clients, 2 127 entretiens,
2 168 contrats, 324 lignes d'encours, 432 objectifs sur 4 niveaux, 360 rémunérations.

Self-service CGP: 40 demandes couvrant les sept statuts, 120 sollicitations dont une
quinzaine hors SLA, 810 rétrocessions dérivées des lignes d'encours.

Le seed ne supprime pas les enregistrements qu'il ne génère plus: après un changement
de générateur qui réduit le périmètre, purger les enregistrements devenus orphelins.

Les données sont volontairement contrastées: distribution de Pareto sur les encours,
saisonnalité de décembre, une quinzaine de cabinets dormants ou en décollecte, et un
tiers des échéances de conformité qui tombent dans les 60 jours.

Deux contraintes que les tests unitaires verrouillent, parce qu'une démonstration plate ne
montre rien. Les demandes d'agrément arrivent **sans cabinet** et par le formulaire public,
et celles au statut Reçue **sans inspecteur**: c'est ce qui rend visible le groupe OR du
rôle Inspecteur. Le cabinet qui porte le siège partenaire concentre demandes,
sollicitations, pièces et rétrocessions, sans quoi l'espace CGP s'ouvre vide.

Les rétrocessions ne sont pas tirées au hasard: elles s'assoient sur l'encours de fin de
mois du même cabinet, les rachats du mois venant en reprise. La démonstration tient donc
devant quelqu'un qui recalcule.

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

### Ce que la licence change, et ce qu'elle ne change pas

La cible est une licence Enterprise; la négociation tarifaire est en cours. Le manifeste
embarque les prédicats dès maintenant: **l'activation n'exigera aucune migration de
données**, seulement une clé. C'est le bénéfice d'avoir dénormalisé les périmètres sur
chaque ligne plutôt que de compter sur les relations.

Fonctionne sans licence, parce que ce sont des permissions d'objet et de champ: le mur
entre les deux réseaux, le masquage des montants de variable et de la note d'instruction,
les objectifs, les rétrocessions, la conformité déclarative, les formulaires publics, tous
les traitements et tous les tableaux de bord.

Ne fonctionne pas: le cloisonnement **à l'intérieur** d'un réseau (conseiller contre
conseiller, agence contre agence, cabinet contre cabinet), et la validation des écritures,
donc un CGP pourrait écrire au nom d'un autre par l'API.

Conséquence opérationnelle tant que la licence n'est pas là: les cinq rôles internes sont
utilisables avec une clause de confiance, mais **les sièges partenaires ne s'ouvrent pas**.
Le self-service dégradé passe alors intégralement par les routes non authentifiées et par
un portail web maîtrisé lisant l'API avec une clé liée à un rôle restreint, le filtrage par
cabinet étant fait dans ce portail.

- **Direction commerciale** — vue consolidée, aucun cloisonnement
- **Inspecteur régional** — ne voit que les cabinets dont il est l'inspecteur, et leurs
  contrats, encours et visites
- **Directeur régional** — le seul rôle qui voit les deux réseaux, sur ses régions
- **Responsable d'agence** et **Conseiller salarié** — agence et portefeuille, sans aucun
  accès au réseau CGP: ce mur-là est une permission d'objet, il tient sans licence
- **Conformité** — instruit les demandes et valide les pièces sur tout le réseau CGP,
  aucun accès au réseau salarié
- **Partenaire CGP** — son propre dossier: contrats, encours, rétrocessions et conventions
  en lecture, demandes, sollicitations, pièces de conformité et inscriptions en écriture.
  La note d'instruction lui est masquée par une permission de champ, `messageAuCabinet` est
  le seul texte qui lui est destiné. Visites et campagnes restent internes

**Ce n'est pas un portail, et il faut le dire.** La navigation n'est pas cadrée par rôle:
un partenaire voit la même barre latérale que le siège, avec des vues vides sur ce qu'il
n'a pas le droit de lire. La page « Espace CGP » est le meilleur substitut atteignable dans
le produit. Un vrai portail est un chantier front séparé consommant l'API.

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
9. **Revue régionale** — Performance du réseau salarié: atteinte par niveau, classement des
   conseillers, simulation de variable
10. **Journée d'un conseiller** — son portefeuille, ses entretiens à suivre, son pipeline
11. **Entrée en relation d'un CGP** — déposer le formulaire public, suivre la demande dans
    le kanban jusqu'à la création automatique de la convention
12. **Espace CGP** — conformité, rétrocessions, dépôt d'une attestation en file de validation

## Hors périmètre du POC

Connexion réelle au SI de gestion, reprise de données, hébergement de production,
conformité DORA et contractualisation de la sous-traitance.
