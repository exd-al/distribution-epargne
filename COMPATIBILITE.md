# Compatibilité

Le seul couplage entre cette application et Twenty est une version. Ce tableau est la
mémoire des combinaisons éprouvées: on ne déploie que ce qui y figure en **KNOWN-GOOD**,
et on y inscrit aussi les combinaisons qui ont échoué, avec leur symptôme.

| Version app | `twenty-sdk` | Serveur testé | Date | Statut |
|---|---|---|---|---|
| 0.1.0 | 2.25.0 | 2.25.1 | 2026-08-01 | Éprouvée, remplacée par 0.2.0 |
| 0.2.0 | 2.25.0 | 2.25.1 | 2026-08-02 | **KNOWN-GOOD** |

Chaque ligne KNOWN-GOOD porte un tag git: `git tag -a demo-<version serveur>`.

## Les trois axes de version

**`version`** — la version de l'application. Le serveur impose un ordre strictement
croissant à l'installation: une version égale renvoie `APP_ALREADY_INSTALLED`, une version
inférieure `CANNOT_DOWNGRADE_APPLICATION`, et `preventVersionDowngrade` est enregistré, ce
qui rend le retour arrière impossible autrement que par `app:uninstall` ou une
restauration. Convention:

| Nature du changement | Bump |
|---|---|
| Aucun changement de manifeste (correction dans une fonction, documentation, jeu de démo) | patch |
| Changement additif du manifeste (objet, champ, vue, rôle, cron) ou montée du SDK | minor |
| Rupture de données (suppression d'un champ porteur de données, changement de type destructif) | major |

Un `npm run deploy` local ne demande aucun bump: le versionnage ne concerne que
`app:publish` et `app:install`.

**`engines.twenty`** — actuellement `>=2.25.0 <3.0.0`. La borne basse est le plancher
**réellement testé**, pas une aspiration: on ne la relève que lorsqu'on consomme une
capacité absente avant, et c'est alors au minimum un minor. La borne haute protège d'un
major amont.

Attention: `npx twenty docker:start` sans argument résout la version la plus récente qui
satisfait ce range. **Toujours passer la version en argument** pour l'instance de
démonstration, et épingler `TAG` dans `distribution-epargne-infra`.

Attention aussi: à l'installation, le serveur compare `engines.twenty` à la version de
migration **complétée du workspace**, pas à celle du binaire. Juste après une montée de
version serveur, l'installation peut être refusée le temps que la migration aboutisse.

**`twenty-sdk` / `twenty-client-sdk`** — toujours strictement égaux, épinglés sans `^`, et
jamais plus récents que le serveur visé. Un SDK en avance ne produit pas un message de
version mais des dizaines d'erreurs `NOT_AVAILABLE` sur des champs système au moment de la
synchronisation. Une montée de version touche donc quatre valeurs dans un seul commit:
les deux SDK, `engines.twenty` si le plancher bouge, et `version`.

## Procédure de montée de version

Serveur d'abord, application ensuite, et **jamais directement sur l'instance de
démonstration**. Deux conteneurs à volumes disjoints coexistent:

| | Conteneur | Port | Remote | Version |
|---|---|---|---|---|
| démo | `twenty-app-dev` | 2020 | `local` | épinglée au KNOWN-GOOD |
| lab | `twenty-app-dev-test` | 2021 | `lab` | celle qu'on teste |

Passer `-r local` ou `-r lab` explicitement à chaque commande `twenty`: c'est le garde-fou
contre un `apply` expérimental qui atterrit sur la démonstration. Et ne jamais lancer deux
synchronisations concurrentes sur un même workspace, les migrations s'entrelacent.

`npm run deploy` n'utilise ni l'un ni l'autre: il réenregistre un remote `deploy` à partir
de `TWENTY_API_URL` du fichier d'environnement courant, à chaque exécution. La cible d'un
déploiement est donc toujours celle du `.env` choisi, jamais un remote resté pointé sur
autre chose. Il l'affiche en première ligne, à lire avant de laisser tourner.

Sur le lab, dans l'ordre. Chaque point a sa commande de détection:

1. `npx twenty dev:typecheck` — le SDK compile encore
2. `cp .twenty/output/manifest.json /tmp/avant.json` **avant** de monter le SDK, puis
   `npx twenty dev:build && diff -u /tmp/avant.json .twenty/output/manifest.json` — toute
   clé apparue ou disparue hors de vos modifications est un changement de schéma imposé
3. `npx twenty apply . -r lab` puis `npx twenty plan -r lab` — le second doit afficher
   `0 to add, 0 to change, 0 to destroy`. Toute ligne `will be destroyed` est une perte de
   données à venir
4. `npm run franciser -- --dry-run` — les compteurs d'actions inconnues sont le canari:
   ils montent dès que Twenty renomme ou ajoute des entrées de menu
5. `npm run rls:configure` — la forme de `upsertRowLevelPermissionPredicates` a-t-elle changé
6. `npx twenty dev:function:exec -n <cron> -r lab` puis `dev:function:logs` sur chaque cron
7. `npx twenty app:publish --private -r lab` puis `npx twenty app:install -r lab` — le vrai
   chemin de release, que `apply` ne teste pas
8. dérouler `DEMO.md` de bout en bout

Si les huit passent: un commit unique montant les versions, une ligne ici, une entrée de
`CHANGELOG.md`, un tag, la reconstruction de la démonstration, et seulement ensuite
l'instance durable (sauvegarde, `TAG=` dans l'infra, `docker compose pull && up -d`, puis
`ENV_FILE=.env.prod npm run deploy`).

Si un point échoue: on ne monte pas, on reste sur le KNOWN-GOOD, et on inscrit le symptôme
dans le tableau ci-dessus. L'instance de démonstration n'est jamais l'endroit où l'on
découvre un problème.

## Ne jamais reconstruire par `docker:reset`

L'entrypoint de l'image rejoue `workspace:seed:dev` au démarrage si le workspace
`20202020-1c25-...` a disparu. Détruire la base, le workspace ou les volumes fait donc
revenir les 649 entreprises Apple au redémarrage suivant. Le chemin correct est
`npm run purge` puis `npm run demo:reset`: le workspace n'est jamais supprimé, seulement
vidé. Voir la section « Remise à blanc » du README.
