# Journal des versions

Format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versionnage sémantique
tel que défini dans [COMPATIBILITE.md](COMPATIBILITE.md).

## [Non publié]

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
