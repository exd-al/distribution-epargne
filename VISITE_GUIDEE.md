# Visite guidée de la démo

Pour parcourir l'instance seul, dans l'ordre, sans rien casser. Compter 35 minutes.
Aucune manipulation n'est destructive: la démo se reconstruit en une commande.

Le déroulé commercial complet, avec les messages à faire passer en réunion, est dans
[DEMO.md](DEMO.md). Ce document-ci est la version « je clique et je comprends ».

## Se connecter

https://demo-epargne.woptimizer.com

Cliquer **Continuer avec l'email**, puis saisir l'adresse et le mot de passe reçus à part.

Huit comptes existent, un par rôle. Commencer par **Camille Boyer**, qui voit tout.

| Compte | Rôle joué |
|---|---|
| Camille Boyer | Administration, voit l'ensemble |
| Antoine Girard | Direction commerciale |
| Hélène Marchand | Directeur régional |
| Sophie Delacroix, Julien Ferrand | Inspecteur régional |
| Laure Mercier | Responsable d'agence |
| Nicolas Reynaud | Conseiller salarié |
| Kevin Vasseur | Partenaire CGP, cabinet Kairos Gestion B |

Le premier chargement est lent, les suivants non. Se connecter cinq minutes avant une
réunion et laisser l'onglet ouvert.

## Se repérer

La barre latérale porte quatre dossiers, plus les tableaux de bord:

- **Pilotage**: contrats, encours mensuels, produits
- **Réseau**: tout ce qui concerne les cabinets CGP
- **Réseau salarié**: agences, conseillers, clients, objectifs
- **Espace CGP**: la vue côté cabinet partenaire

Toutes les données sont fictives et générées. Elles sont cohérentes entre elles: un
cabinet dormant l'est parce que sa collecte s'est arrêtée, pas parce qu'on a coché une case.

---

## 1. Le tableau de bord (3 min)

Tableaux de bord, **Pilotage de la distribution**.

Collecte brute 79 M€, rachats 51 M€, collecte nette 29 M€ sur 18 mois. La courbe
mensuelle, la ventilation par région avec une région en collecte négative, le donut par
famille de produit.

**À retenir:** aucune de ces valeurs n'est saisie dans le CRM. Elles viennent d'une
extraction mensuelle du SI de gestion, rapprochée sur le numéro ORIAS du cabinet. On y
revient à l'arrêt 8.

## 2. Le réseau de cabinets (3 min)

Réseau, **Cabinets partenaires**.

50 cabinets: ORIAS, segment, région, statut d'activité, encours, collecte de l'année,
inspecteur rattaché.

Puis Réseau, **Cycle de vie du réseau**: le même réseau en kanban, de la prise de contact
à la résiliation, avec la collecte agrégée par colonne.

## 3. Les cabinets à relancer (3 min)

Réseau, **Cabinets à relancer**.

Quinze cabinets dormants ou en décollecte, le plus ancien contact en tête. C'est la liste
de rappel de l'inspecteur le lundi matin.

**À retenir:** ce statut n'est pas une étiquette posée à la main. Un traitement nocturne le
recalcule à partir des douze derniers mois de collecte et de la date de dernier contact.
Un cabinet qui repart bascule tout seul, un cabinet qu'on oublie tombe tout seul.

Ouvrir **Kairos Méridien 30** (segment Or, dormant) pour voir le cas typique: un bon
cabinet qu'on est en train de perdre sans s'en apercevoir.

## 4. La fiche cabinet (3 min)

Depuis Cabinets partenaires, ouvrir **Groupe Avenir 41**, premier du réseau.

Le panneau de gauche porte l'identité: ORIAS, segment, région, statut, encours, collecte,
dernier contact, inspecteur.

L'onglet **Distribution**, ajouté par notre application à côté de Timeline, rassemble
contrats, encours mensuels, conventions, habilitations, visites, demandes, sollicitations
et rétrocessions. Tout ce qui lie l'assureur à ce cabinet, sur un écran.

Dans la timeline, les lignes signées « Distribution Épargne » sont les traitements
automatiques, pas un utilisateur.

## 5. L'assistant IA (3 min)

Réseau, **Actions de suivi**, ouvrir une visite et lire le compte rendu.

Ouvrir le chat et demander à l'assistant d'animation réseau de le synthétiser: points
saillants, niveau de risque sur la relation, prochaine action.

Il répond en quelques secondes: les trois points saillants, le niveau de risque avec sa
justification, la prochaine action. Il travaille uniquement sur ce qu'il y a dans le CRM et
a pour consigne de ne jamais inventer un montant ni une date.

**À retenir:** le modèle se choisit dans Paramètres > IA, il n'est pas figé dans
l'application. On peut en changer sans rien redéployer, et l'assistant n'est appelé que
quand un utilisateur le sollicite, donc le coût suit l'usage réel.

## 6. La conformité (2 min)

Réseau, **Échéances de conformité**.

185 pièces suivies (ORIAS, RC Pro, formation DDA, LCB-FT), celles qui expirent en tête. Le
statut est recalculé chaque nuit avec un préavis de 60 jours, et une relance part
automatiquement au cabinet.

**À retenir:** c'est l'argument ACPR. Le registre de conformité des distributeurs est tenu
par l'outil, pas par un tableur que personne ne relit.

## 7. Le cloisonnement (3 min)

Se déconnecter, se reconnecter en **Sophie Delacroix** (inspecteur), puis en
**Kevin Vasseur** (partenaire CGP).

En cible: l'inspecteur ne voit que ses cabinets, le partenaire ne voit que le sien.

**Sur cette instance, ce n'est pas actif.** Le cloisonnement ligne à ligne relève de
l'édition Enterprise de Twenty. Tout est écrit et embarqué dans l'application, il ne manque
que la clé de licence, et son activation ne demandera aucune reprise de données. En
attendant, chaque compte voit toutes les lignes des objets auxquels son rôle donne accès.

Ce qui fonctionne malgré tout, et qu'on peut montrer: en Nicolas Reynaud (conseiller
salarié), les dossiers Réseau et Espace CGP sont vides. Le mur entre les deux réseaux est
une permission d'objet, elle ne dépend d'aucune licence.

## 8. Le flux du SI de gestion (2 min)

Étape en ligne de commande, je la joue en direct.

On envoie un mois de plus, le tableau de bord gagne un point. On rejoue le même mois, les
lignes sont mises à jour et non dupliquées, ce qui permet de recevoir des corrections
après coup.

**À retenir:** le CRM ne remplace pas le SI de gestion, il en consomme une extraction
mensuelle. Le raccordement est un fichier, pas un projet d'urbanisation.

## 9. La revue régionale (4 min)

Tableaux de bord, **Performance du réseau salarié**.

Taux d'atteinte moyen par niveau, production suivie, répartition des objectifs par statut.
432 objectifs sur quatre niveaux, du conseiller au réseau entier.

Puis Réseau salarié, **Objectifs des conseillers**, trier par taux d'atteinte: le
classement va de 0 à 223 %. Et **Rémunérations variables**: le trimestre en cours est
simulé, les précédents sont payés.

**À retenir si la question technique vient:** Twenty n'a ni champ formule ni cumul
automatique. Un taux d'atteinte calculé à l'affichage ne remonterait dans aucun total,
aucun tri, aucune alerte. Il est donc recalculé et stocké chaque nuit, et c'est ce qui
permet de trier et d'alerter dessus.

## 10. La journée d'un conseiller (4 min)

Réseau salarié, **Clients**, **Entretiens à suivre**, **Pipeline de souscription**.

900 clients répartis sur 114 conseillers et 18 agences, 2 127 entretiens avec leurs
comptes rendus, un pipeline en kanban par étape de souscription.

**À retenir:** le client final est un objet dédié, distinct des contacts des cabinets CGP.
C'est ce choix qui permet au mur entre les deux réseaux de tenir sans licence Enterprise.

## 11. L'entrée en relation d'un cabinet (4 min)

Étape en ligne de commande pour la première partie, je la joue en direct.

On simule un formulaire déposé sur le site de l'assureur par un cabinet inconnu. La
réponse tient en une référence.

Puis Réseau, **Demandes à instruire**: la demande est déjà là, affectée à l'inspecteur de
sa région et passée en instruction, sans intervention humaine. Rejouer le formulaire ne
crée pas de doublon.

Faire glisser la demande jusqu'à **Validée** dans le kanban, puis rafraîchir: le cabinet a
été créé, et sa convention de distribution aussi, en attente de signature.

**Trois points à connaître:**

- la demande ne crée pas de fiche cabinet à la réception. Sinon un formulaire ouvert
  produirait autant de fiches que de curieux. Le rapprochement se fait sur l'ORIAS, la
  fiche n'existe qu'à la validation;
- une route publique ne peut pas être authentifiée dans Twenty. Le contrôle est un secret
  partagé entre le site et le CRM. C'est suffisant derrière un site qu'on maîtrise, ce
  n'est pas une API ouverte;
- il n'existe aucun moyen de déposer un fichier sans être connecté. Le formulaire public
  collecte des informations et au mieux un lien, jamais un PDF. Ne pas promettre le dépôt
  de l'attestation ORIAS depuis le site.

## 12. L'espace CGP (4 min)

Se reconnecter en **Kevin Vasseur**, puis Espace CGP, **Mon espace**.

La synthèse de son cabinet: statut de conformité, prochaine échéance, dernière
rétrocession, demandes en cours. Puis **Mes rétrocessions**: 18 mois de commissions
assises sur l'encours de fin de mois, les mois payés, le mois à payer et sa référence de
règlement.

Déposer une pièce: menu de commandes (Cmd+K), **Déposer une pièce de conformité**. Côté
siège, elle arrive dans Réseau, **Pièces à valider**.

**Le cadrage à donner, sans le noyer:** ce n'est pas un portail. La navigation de Twenty
n'est pas cadrée par rôle, un partenaire voit la même barre latérale que le siège, avec des
vues vides sur ce qu'il ne peut pas lire. « Mon espace » est le meilleur substitut
atteignable dans le produit. Un vrai portail est un chantier front séparé qui consomme la
même API, à chiffrer à part.

---

## Ce qui n'est pas actif sur cette instance

| Quoi | Pourquoi | Effet visible |
|---|---|---|
| Cloisonnement ligne à ligne | Licence Enterprise non posée | Chaque compte voit toutes les lignes des objets de son rôle |

Ça se règle par une clé de licence, sans toucher au modèle de données ni aux écrans.

Conséquence pratique à ne pas oublier: **on n'ouvre pas d'accès à un vrai cabinet externe
sur cette instance**, il verrait ses concurrents.

## Questions probables

- *Combien d'utilisateurs ?* Sept rôles couvrent les deux réseaux. Le dimensionnement réel
  dépend de l'ouverture ou non des accès aux cabinets partenaires, qui est une question de
  licence.
- *Peut-on cloisonner sans licence ?* Entre les deux réseaux oui, à l'intérieur d'un
  réseau non. Et sans licence un cabinet pourrait aussi écrire au nom d'un autre par
  l'API. C'est pour ça que les accès partenaires restent fermés en attendant.
- *Et notre SI de gestion ?* Une extraction mensuelle suffit pour démarrer, un flux
  quotidien est possible ensuite.
- *Hébergement et réversibilité ?* Auto-hébergeable en France, code ouvert, données dans
  un PostgreSQL standard. C'est la réponse DORA.
- *Reprise de l'existant ?* Hors périmètre du POC. Tout ce qui est présenté est fictif.
- *Combien de temps pour un deuxième client ?* L'application est un package versionné qui
  s'installe sur une instance neuve en une commande. L'essentiel du delta sera du métier,
  pas de la technique.
