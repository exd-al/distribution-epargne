# Scénario de démonstration

Durée cible 20 minutes pour les huit premiers temps (réseau CGP), 35 minutes avec les
quatre temps de la phase 2 (réseau salarié et self-service CGP).

Les URLs des huit premiers temps sont celles de l'instance de démonstration
(`http://localhost:2020`). Les temps 9 à 12 se naviguent par la barre latérale plutôt que
par URL: les identifiants de vues sont propres à chaque instance, et un lien mort en
réunion coûte plus cher que deux clics.

## Avant la réunion

- Serveur démarré (`npx twenty docker:start`), application synchronisée (`npx twenty apply .`),
  puis `npm run demo:reset` (purge des données de développement, seed, francisation).
  Redémarrer le serveur ensuite: le cache des actions du menu de commandes et le nom du
  workspace ne se rafraîchissent pas à chaud.
- **Se connecter avant** et laisser les onglets ouverts: le premier chargement est lent.
- Un prérequis reste à trancher, voir la fin de ce document: la licence Enterprise pour le
  cloisonnement ligne à ligne.
- Ouvrir un terminal sur le dossier de l'application pour les temps 8 et 11.
- Pour le temps 11, poser le secret du formulaire public une fois pour toutes:
  `npm run secret -- SECRET_FORMULAIRE_PUBLIC 'valeur-de-demo'`. Sans lui la route refuse
  tout le monde, c'est le comportement voulu mais il ruine la démonstration.

## 1. Le tableau de bord (3 min)

http://localhost:2020/object/dashboard/7c4bcc66-3f86-45ae-872c-3942f762a0cd

Ce qu'on montre: collecte brute 79 M€, rachats 51 M€, collecte nette 29 M€ sur 18 mois,
la courbe mensuelle avec le pic de fin d'année, la ventilation par région avec une
région en collecte négative, et le donut par famille de produit.

Le message: aucune de ces valeurs n'est saisie dans le CRM. Elles viennent du flux
mensuel du SI de gestion, ingéré par l'application. On y revient au temps 8.

## 2. Le réseau (3 min)

http://localhost:2020/objects/companies?viewId=ea396be7-387b-4b00-88e3-210febea8a43

50 cabinets, numéro ORIAS, segment, région, statut d'activité, encours, collecte YTD,
inspecteur. La vue filtre sur le numéro ORIAS: si l'instance héberge d'autres comptes
que des distributeurs, seuls les cabinets remontent ici.

Puis le kanban du cycle de vie, qui agrège la collecte par colonne:

http://localhost:2020/objects/companies?viewId=6954f63c-76b7-4e07-829e-82ed01704e6d

## 3. Les cabinets à relancer (3 min)

http://localhost:2020/objects/companies?viewId=d0ba7148-a6b8-4dd2-aade-4efc0e19ab56

Quinze cabinets dormants ou en décollecte, le plus ancien contact en tête. C'est la
liste de rappel de l'inspecteur, et c'est ce qui n'existe nulle part aujourd'hui.

Insister: ce statut n'est pas une étiquette posée à la main. Un traitement nocturne le
recalcule à partir des douze derniers mois de collecte et de la date de dernier contact.
Un cabinet qui repart bascule tout seul.

Deux exemples parlants:
- Kairos Méridien 30 — segment Or, dormant depuis août 2025
  http://localhost:2020/object/company/cf9d8273-05b1-4551-869f-1ff976f8a2d4
- Solstice Finance V — segment Or, en décollecte
  http://localhost:2020/object/company/84f8bcb3-05fb-4d6f-827f-936d25829900

## 4. La fiche cabinet (3 min)

http://localhost:2020/object/company/816b99e0-0e7a-41b4-887f-b7dc31289b86
(Groupe Avenir 41, premier du réseau avec 2,5 M€ de collecte YTD)

Panneau latéral: ORIAS, segment, région, statut, encours, collecte YTD, dernier contact,
inspecteur, utilisateur partenaire.

Onglet **Distribution**, ajouté par l'application à côté de Timeline: contrats, encours
mensuels, conventions, habilitations, visites et participations aux campagnes, chacun
en liste dépliable.

Puis la timeline: les modifications tracées au nom de « Distribution Épargne » sont
celles des traitements automatiques, pas d'un utilisateur.

Note: l'ordre des blocs dans l'onglet n'est pas pilotable depuis le manifeste. Il se
règle à la main dans l'interface (mode édition de l'onglet) et n'est pas rejoué à la
réinstallation.

## 5. L'agent IA (3 min)

http://localhost:2020/object/visite/cbc3565e-d942-44ce-86cf-d6d1ae1f2ccc
(Point trimestriel de production, Kairos Méridien 30)

Lire le compte rendu, puis ouvrir le chat et demander à l'agent
« Assistant d'animation réseau » de le synthétiser: trois points saillants, niveau de
risque sur la relation, prochaine action avec échéance.

Enchaîner sur une préparation de rendez-vous: « prépare-moi le point avec Groupe Avenir 41 ».
L'agent lit la tendance de collecte, les produits absents et l'historique des visites.

**Prérequis:** une clé de fournisseur de modèles sur le serveur, et un modèle choisi dans
Paramètres > IA. C'est posé sur l'instance de démonstration.

## 6. La conformité (2 min)

http://localhost:2020/objects/habilitations?viewId=bbe5c4b1-a293-47e8-bc73-2877faa4dc1a

185 pièces suivies (ORIAS, RC Pro, formation DDA, LCB-FT), 50 en alerte, la plus proche
de l'expiration en tête. Le statut est recalculé chaque nuit à partir de la date
d'expiration, avec un préavis de 60 jours.

C'est l'argument ACPR: le registre de conformité des distributeurs est tenu par l'outil,
pas par un tableur.

## 7. Le cloisonnement (3 min)

Se reconnecter successivement avec un compte inspecteur puis avec le compte partenaire
(Kevin Vasseur, rattaché au cabinet Kairos Gestion B
http://localhost:2020/object/company/f6c03039-b27b-4e9a-84ce-7aeb97aa036d).

L'inspecteur ne voit que ses cabinets, leurs contrats, leurs encours et ses visites.
Le partenaire ne voit que sa propre fiche, ses contrats et ses encours: ni les autres
cabinets, ni les comptes rendus de visite, ni les campagnes.

**Prérequis:** fonction Twenty Enterprise, voir plus bas.

## 8. Le flux du SI (2 min)

Dans le terminal, sur le dossier de l'application:

```bash
npm run flux -- --mois 2026-08
```

Puis rafraîchir le tableau de bord: un point de plus sur la courbe. Rejouer la même
commande: les lignes sont mises à jour, pas dupliquées, ce qui permet de recevoir des
corrections a posteriori.

Le message de conclusion: le CRM ne remplace pas le SI de gestion, il en consomme une
extraction mensuelle rapprochée sur le numéro ORIAS. Le raccordement est un fichier,
pas un projet d'urbanisation.

## 9. La revue régionale (4 min)

Dashboards → **Performance du réseau salarié**.

Le taux d'atteinte moyen par niveau, la production suivie, la répartition des objectifs par
statut. 432 objectifs sur quatre niveaux, du conseiller au réseau.

Le point à faire passer: Twenty n'a **ni champ formule ni rollup**. Un taux d'atteinte
calculé à l'affichage ne remonterait dans aucun agrégat, aucun tri, aucun kanban et aucune
alerte. Il est donc matérialisé chaque nuit par un traitement, et c'est ce qui permet de
trier, filtrer et alerter dessus.

Deuxième point, si la question vient: chaque widget est groupé par niveau et n'agrège
jamais au-dessus. Un objectif de conseiller, celui de son agence et celui de sa région
portent la même production; une somme tous niveaux confondus la compterait trois fois.

Puis Réseau salarié → **Objectifs des conseillers**, trié par taux d'atteinte: le classement
va de 0 à 223 %, avec les quatre statuts représentés. Et **Rémunérations variables**: le
trimestre en cours est simulé, les précédents sont payés.

## 10. La journée d'un conseiller (4 min)

Réseau salarié → **Clients**, **Entretiens à suivre**, **Pipeline de souscription**.

900 clients répartis sur 114 collaborateurs et 18 agences, 2 127 entretiens avec comptes
rendus rédigés, un pipeline kanban par étape de souscription.

Le mur entre les deux réseaux est ici: un conseiller salarié n'a **aucun** accès aux
cabinets CGP, aux visites d'animation ni aux conventions. Ce mur est une permission
d'objet, pas un cloisonnement ligne à ligne: il tient sans licence Enterprise. C'est
délibéré, et c'est pour cela que le client final est un objet dédié plutôt qu'un `person`.

## 11. L'entrée en relation d'un CGP (4 min)

Dans le terminal, jouer le formulaire public du site de l'assureur:

```bash
curl -X POST http://localhost:2020/s/demandes-publiques \
  -H 'Content-Type: application/json' \
  -H 'x-secret-formulaire: valeur-de-demo' \
  -d '{"raisonSociale":"Cabinet Vallée Conseil","numeroOrias":"87654321",
       "emailContact":"contact@vallee-conseil.fr","regionCommerciale":"AURA",
       "typeDemande":"AGREMENT","gammesDemandees":["PER"]}'
```

La réponse tient en une référence. Puis Réseau → **Demandes à instruire**: la demande est
déjà là, affectée à l'inspecteur de la région et passée en instruction, sans intervention.

Rejouer la même commande: **même référence, aucun doublon**. L'idempotence est portée par
un index unique sur une référence dérivée de la charge utile.

Faire glisser la demande jusqu'à **Validée** dans le kanban. Rafraîchir: le cabinet a été
créé et la convention de distribution aussi, en signature.

Trois choses à dire, dans cet ordre:

- la demande **n'a pas créé de cabinet** à la réception. Un formulaire public ouvert
  créerait sinon autant de fiches entreprise que de curieux. Le rapprochement se fait sur
  le numéro ORIAS, la fiche n'existe qu'à la validation;
- une route publique **ne peut pas** être authentifiée dans Twenty: elle n'accepte qu'un
  JWT de session, jamais une clé d'API. Le contrôle est un secret partagé en en-tête. C'est
  suffisant derrière un site maîtrisé, ce n'est pas une API ouverte;
- **il n'existe aucun chemin d'upload de fichier non authentifié.** Le formulaire public
  collecte des métadonnées et au mieux un lien. Les pièces arrivent au temps suivant.

## 12. L'espace CGP (4 min)

Se reconnecter avec le compte partenaire (Kevin Vasseur), puis Espace CGP → **Mon espace**.

La synthèse du cabinet: statut de conformité, prochaine échéance, dernière rétrocession,
demandes en cours. Puis **Mes rétrocessions**: 18 mois de commissions, assises sur l'encours
de fin de mois, avec les mois payés, le mois à payer et sa référence de règlement.

Déposer une pièce: menu de commandes → **Déposer une pièce de conformité**. Côté siège, elle
apparaît dans Réseau → **Pièces à valider**.

Le cadrage à donner, sans le noyer: **ce n'est pas un portail**. La navigation de Twenty
n'est pas cadrée par rôle, un partenaire voit la même barre latérale que le siège avec des
vues vides sur ce qu'il ne peut pas lire. « Mon espace » est le meilleur substitut
atteignable dans le produit. Un vrai portail est un chantier front séparé qui consomme la
même API, et le modèle est prêt pour ça.

## Les prérequis à trancher

**Licence Enterprise.** La cible est une licence Enterprise, la négociation tarifaire est
en cours. Tant qu'elle n'est pas posée, le cloisonnement ligne à ligne (temps 7) est
inactif: les rôles et les permissions par objet fonctionnent, mais un utilisateur voit
toutes les lignes des objets auxquels il a accès. `npm run cloisonnement:verifier` le dit
explicitement, et c'est le seul signal: le serveur accepte les prédicats sans erreur.

Deux conséquences pour la réunion. Le temps 7 se fait avec une licence d'évaluation, ou
s'annonce comme une capacité de la version Enterprise. Et le temps 12 se présente avec sa
réserve: les sièges partenaires ne s'ouvriront qu'avec la licence, faute de quoi un cabinet
verrait ses concurrents. Le manifeste embarque déjà tous les prédicats, donc l'activation
ne demandera qu'une clé, aucune migration de données.

**Secret du formulaire public.** La valeur d'une variable d'application `isSecret` n'est
jamais injectée depuis le manifeste: elle se pose par instance avec `npm run secret`. Sans
elle, le temps 11 échoue en `non_autorise`. Le défaut est fermé, c'est voulu.

**Clé de modèle IA.** L'agent (temps 5) exige une clé de fournisseur dans les variables
d'environnement du serveur et du worker, puis un modèle sélectionné dans Paramètres > IA.
Attention: une valeur posée depuis le panneau d'administration est stockée en base et prend
le pas sur la variable d'environnement.

**Locale du serveur.** Les libellés de dates des graphiques sont formatés avec la
locale du processus serveur, pas celle de l'utilisateur. Sans `LC_ALL=fr-FR` sur le
conteneur, l'axe du graphique de collecte (temps 1) affiche « January 2026 ». À régler
au démarrage du conteneur.

## Questions probables

- *Combien d'utilisateurs ?* Sept rôles couvrent les deux réseaux: direction commerciale,
  directeur régional, inspecteur, responsable d'agence, conseiller salarié, conformité,
  partenaire CGP. Le dimensionnement réel dépend de l'ouverture ou non des sièges
  partenaires, qui est une question de licence.
- *Comment un conseiller salarié est-il rattaché ?* Sa fiche collaborateur est la source de
  vérité de l'organigramme; le compte utilisateur n'en est que la projection, posée
  automatiquement, et c'est elle que lit le cloisonnement.
- *Peut-on cloisonner sans licence ?* Entre les deux réseaux, oui: c'est une permission
  d'objet. À l'intérieur d'un réseau, non. Et la validation des écritures disparaît aussi,
  donc un CGP pourrait écrire au nom d'un autre par l'API. C'est pour cela que les sièges
  partenaires ne s'ouvrent pas avant la licence.
- *Et notre SI de gestion ?* Le temps 8 y répond: une extraction mensuelle suffit pour
  démarrer, un flux quotidien est possible ensuite.
- *Hébergement et réversibilité ?* Auto-hébergeable en France, code ouvert, données dans
  un PostgreSQL standard. C'est l'argument DORA.
- *Reprise de l'existant ?* Hors périmètre du POC. Les 50 cabinets et 18 mois d'encours
  présentés sont un jeu fictif.
