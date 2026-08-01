# Scénario de démonstration

Durée cible 20 minutes, 8 temps. Les URLs sont celles de l'instance locale
(`http://localhost:2020`); sur un autre serveur, seuls les identifiants changent.

## Avant la réunion

- Serveur démarré (`npx twenty docker:start`), application synchronisée (`npx twenty apply .`),
  puis `npm run demo:reset` (purge des données de développement, seed, francisation).
  Redémarrer le serveur ensuite: le cache des actions du menu de commandes et le nom du
  workspace ne se rafraîchissent pas à chaud.
- **Se connecter avant** et laisser les onglets ouverts: le premier chargement est lent.
- Deux prérequis à trancher, voir la fin de ce document: licence Enterprise pour le
  cloisonnement, clé de modèle IA pour l'agent.
- Ouvrir un terminal sur le dossier de l'application pour le temps 8.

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

**Prérequis:** l'instance de démonstration n'a pas de clé de modèle IA configurée.
À faire avant la réunion, sinon retirer ce temps.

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

## Les deux prérequis à trancher

**Licence Enterprise.** Le cloisonnement ligne à ligne (temps 7) est une fonction
Twenty Enterprise. Sans licence, les rôles et les permissions par objet fonctionnent,
mais un utilisateur voit toutes les lignes des objets auxquels il a accès. Soit on
obtient une licence d'évaluation avant la réunion, soit on retire le temps 7 et on
l'annonce comme une capacité de la version Enterprise.

**Clé de modèle IA.** L'agent (temps 5) exige un modèle configuré sur le serveur.
À prévoir dans les variables d'environnement de l'instance de démonstration.

**Locale du serveur.** Les libellés de dates des graphiques sont formatés avec la
locale du processus serveur, pas celle de l'utilisateur. Sans `LC_ALL=fr-FR` sur le
conteneur, l'axe du graphique de collecte (temps 1) affiche « January 2026 ». À régler
au démarrage du conteneur.

## Questions probables

- *Combien d'utilisateurs ?* Le vertical est dimensionné pour la direction commerciale
  et les inspecteurs régionaux. L'extension au réseau salarié et le self-service CGP
  sont la phase 2.
- *Et notre SI de gestion ?* Le temps 8 y répond: une extraction mensuelle suffit pour
  démarrer, un flux quotidien est possible ensuite.
- *Hébergement et réversibilité ?* Auto-hébergeable en France, code ouvert, données dans
  un PostgreSQL standard. C'est l'argument DORA.
- *Reprise de l'existant ?* Hors périmètre du POC. Les 50 cabinets et 18 mois d'encours
  présentés sont un jeu fictif.
