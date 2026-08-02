# Journal des versions

Format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versionnage sémantique
tel que défini dans [COMPATIBILITE.md](COMPATIBILITE.md).

## [0.2.0] - 2026-08-02

### Ajouté — phase 2: réseau salarié et self-service CGP

- **Réseau salarié**: objets `agence`, `collaborateur`, `clientFinal` et `entretien`,
  extensions de `contrat`, `encoursMensuel` et `opportunity` par canal de distribution,
  trois rôles (directeur régional, responsable d'agence, conseiller salarié) et leur
  cloisonnement par région, agence ou matricule.
- **Objectifs et rémunération variable**: objets `objectif` et `remunerationVariable`, deux
  traitements nocturnes, un tableau de bord de performance. Le taux d'atteinte est
  matérialisé faute de champ formule ou de rollup dans Twenty.
- **Self-service CGP**: objets `demande`, `sollicitation` et `retrocession`, extension de
  `habilitation` à la conformité déclarative (pièce, circuit de validation, déposant), rôle
  Conformité, passage du rôle Partenaire CGP en écriture.
- Deux routes publiques de dépôt (`/s/demandes-publiques`, `/s/sollicitations-publiques`)
  protégées par un secret partagé, idempotentes par référence dérivée, et qui ne créent
  jamais de cabinet à la réception.
- Circuit d'instruction: affectation automatique à l'inspecteur de la région quand il est
  identifiable sans ambiguïté, création de la convention ou de l'habilitation à la
  validation, rejouable sans doublon.
- Route `/s/flux-retrocessions`, suivi de SLA des sollicitations, relance de conformité
  automatique à J-60.
- Page autonome « Espace CGP » et quatre composants front, trois actions du menu de
  commandes, 20 vues et deux tableaux de bord supplémentaires.
- `npm run secret` pour poser la valeur des variables d'application `isSecret`, qui n'est
  jamais injectée depuis le manifeste.
- Jeu de démonstration étendu aux deux réseaux et au self-service, et `DEMO.md` porté à
  douze temps.

### Corrigé

- `npm run purge` ne vidait aucun objet de la phase 2 et détruisait le tableau de bord de
  performance avec la mise en page portée par le manifeste.
- `conventionDistribution` et `participationCampagne` n'avaient pas de pivot
  `partenaireUser`: les deux objets restaient visibles au-delà du cabinet rattaché.
- Les actions du menu de commandes posées par l'application gonflaient le compteur de
  nouveautés amont de `franciser`, qui est le canari des montées de version.
- `npm run purge` détruisait **toute** entrée de navigation de type page, donc la page
  « Mon espace CGP » portée par le manifeste, avec sa mise en page.
- `npm run deploy` réutilisait un remote de nom fixe: viser une autre instance que la
  précédente échouait en « Authentication failed », sans que le message n'indique que le
  conflit venait du nom. Le nom est désormais dérivé de l'URL cible.
- `recalcul-statut-activite` réécrivait les 45 cabinets à chaque passage et rapportait
  toujours le même nombre: il ne pouvait donc plus servir à détecter une divergence. Il n'écrit
  maintenant que sur écart réel, comme les autres traitements.

### Modifié

- Le dépôt est officiellement en npm: `package-lock.json` est versionné, les déclarations
  yarn sont retirées, et toutes les commandes de la documentation et des en-têtes de
  scripts sont alignées.
- `SEUIL_DORMANCE_JOURS` et `PREAVIS_CONFORMITE_JOURS` sont désormais lues depuis les
  variables d'application au lieu d'être redéclarées en dur dans les crons. Les régler
  dans l'interface change réellement le comportement.
- `engines.twenty` se borne en haut (`>=2.25.0 <3.0.0`) pour ne pas embarquer un major amont.

### Ajouté

- `COMPATIBILITE.md`: matrice des versions éprouvées et procédure de montée de version.
- Règle de lint interdisant les imports de `twenty-shared`, perdue lors de l'extraction du
  monorepo (le paquet est interne à Twenty et absent d'une installation d'application).

## [0.1.0] - 2026-08-01

Première version du vertical, périmètre phase 1: animation d'un réseau de cabinets CGP.

### Ajouté

- 8 objets métier et l'extension du cabinet sur l'objet standard `company`.
- 11 vues, un tableau de bord de pilotage, un onglet Distribution sur la fiche cabinet.
- 3 rôles et leurs prédicats de cloisonnement inspecteur et partenaire.
- 2 traitements nocturnes (conformité, statut d'activité) et un déclencheur sur visite.
- Un agent d'animation réseau.
- Une route d'ingestion du flux mensuel du SI de gestion.
- Les scripts d'exploitation: déploiement, jeu de démonstration, francisation, remise à
  blanc, cloisonnement.
