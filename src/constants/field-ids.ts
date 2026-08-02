// Tous les identifiants de champs de l'application, centralisés pour éviter les
// imports circulaires entre les deux extrémités d'une relation.
// Convention: préfixe = objet porteur du champ.

// Cabinet CGP (objet standard `company`)
export const COMPANY_NUMERO_ORIAS = 'ca1ac0c0-0000-4000-8000-000000000001';
export const COMPANY_SEGMENT = 'ca1ac0c0-0000-4000-8000-000000000002';
export const COMPANY_REGION = 'ca1ac0c0-0000-4000-8000-000000000003';
export const COMPANY_STATUT_ACTIVITE = 'ca1ac0c0-0000-4000-8000-000000000004';
export const COMPANY_ENCOURS_TOTAL = 'ca1ac0c0-0000-4000-8000-000000000005';
export const COMPANY_COLLECTE_YTD = 'ca1ac0c0-0000-4000-8000-000000000006';
export const COMPANY_DATE_DERNIER_CONTACT =
  'ca1ac0c0-0000-4000-8000-000000000007';
export const COMPANY_INSPECTEUR = 'ca1ac0c0-0000-4000-8000-000000000008';
export const COMPANY_PARTENAIRE_USER = 'ca1ac0c0-0000-4000-8000-000000000009';
export const COMPANY_CONVENTIONS = 'ca1ac0c0-0000-4000-8000-000000000010';
export const COMPANY_HABILITATIONS = 'ca1ac0c0-0000-4000-8000-000000000011';
export const COMPANY_CONTRATS = 'ca1ac0c0-0000-4000-8000-000000000012';
export const COMPANY_ENCOURS_MENSUELS = 'ca1ac0c0-0000-4000-8000-000000000013';
export const COMPANY_PARTICIPATIONS = 'ca1ac0c0-0000-4000-8000-000000000014';
export const COMPANY_VISITES = 'ca1ac0c0-0000-4000-8000-000000000015';

// Conseiller (objet standard `person`)
export const PERSON_HABILITATIONS = 'ca1ac0d0-0000-4000-8000-000000000010';
export const PERSON_CONTRATS = 'ca1ac0d0-0000-4000-8000-000000000011';
export const PERSON_VISITES = 'ca1ac0d0-0000-4000-8000-000000000012';

// Membre du workspace (inspecteur régional ou utilisateur partenaire)
export const MEMBER_CABINETS_ANIMES = 'ca1ac0e0-0000-4000-8000-000000000010';
export const MEMBER_CABINETS_PARTENAIRE =
  'ca1ac0e0-0000-4000-8000-000000000011';
export const MEMBER_VISITES = 'ca1ac0e0-0000-4000-8000-000000000012';
export const MEMBER_CONTRATS_INSPECTES = 'ca1ac0e0-0000-4000-8000-000000000013';
export const MEMBER_CONTRATS_PARTENAIRE =
  'ca1ac0e0-0000-4000-8000-000000000014';
export const MEMBER_ENCOURS_INSPECTES = 'ca1ac0e0-0000-4000-8000-000000000015';
export const MEMBER_ENCOURS_PARTENAIRE = 'ca1ac0e0-0000-4000-8000-000000000016';

// Périmètre de l'utilisateur, lu par les prédicats de cloisonnement. Ces champs sont
// scalaires et non des relations: un prédicat compare un champ de l'enregistrement à la
// valeur portée ici par le membre appelant, et Twenty ne sait pas traverser une relation
// pour cela. Ils sont projetés depuis la fiche collaborateur, jamais saisis à la main.
export const MEMBER_PERIMETRE_REGIONS = 'ca1ac0e0-0000-4000-8000-000000000001';
export const MEMBER_CODE_AGENCE = 'ca1ac0e0-0000-4000-8000-000000000002';
export const MEMBER_MATRICULE = 'ca1ac0e0-0000-4000-8000-000000000003';

// Convention de distribution
export const CONVENTION_REFERENCE = 'ca1ac001-0000-4000-8000-000000000001';
export const CONVENTION_CABINET = 'ca1ac001-0000-4000-8000-000000000002';
export const CONVENTION_DATE_SIGNATURE =
  'ca1ac001-0000-4000-8000-000000000003';
export const CONVENTION_DATE_ECHEANCE = 'ca1ac001-0000-4000-8000-000000000004';
export const CONVENTION_TAUX_RETROCESSION =
  'ca1ac001-0000-4000-8000-000000000005';
export const CONVENTION_GAMMES = 'ca1ac001-0000-4000-8000-000000000006';
export const CONVENTION_STATUT = 'ca1ac001-0000-4000-8000-000000000007';

// Habilitation / conformité
export const HABILITATION_LIBELLE = 'ca1ac002-0000-4000-8000-000000000001';
export const HABILITATION_TYPE = 'ca1ac002-0000-4000-8000-000000000002';
export const HABILITATION_CABINET = 'ca1ac002-0000-4000-8000-000000000003';
export const HABILITATION_CONSEILLER = 'ca1ac002-0000-4000-8000-000000000004';
export const HABILITATION_DATE_OBTENTION =
  'ca1ac002-0000-4000-8000-000000000005';
export const HABILITATION_DATE_EXPIRATION =
  'ca1ac002-0000-4000-8000-000000000006';
export const HABILITATION_STATUT = 'ca1ac002-0000-4000-8000-000000000007';
export const HABILITATION_JUSTIFICATIF =
  'ca1ac002-0000-4000-8000-000000000008';

// Produit
export const PRODUIT_NOM = 'ca1ac003-0000-4000-8000-000000000001';
export const PRODUIT_CODE = 'ca1ac003-0000-4000-8000-000000000002';
export const PRODUIT_FAMILLE = 'ca1ac003-0000-4000-8000-000000000003';
export const PRODUIT_GAMME = 'ca1ac003-0000-4000-8000-000000000004';
export const PRODUIT_TAUX_RETROCESSION =
  'ca1ac003-0000-4000-8000-000000000005';
export const PRODUIT_STATUT = 'ca1ac003-0000-4000-8000-000000000006';
export const PRODUIT_CONTRATS = 'ca1ac003-0000-4000-8000-000000000010';
export const PRODUIT_ENCOURS_MENSUELS = 'ca1ac003-0000-4000-8000-000000000011';

// Contrat
export const CONTRAT_NUMERO = 'ca1ac004-0000-4000-8000-000000000001';
export const CONTRAT_CABINET = 'ca1ac004-0000-4000-8000-000000000002';
export const CONTRAT_CONSEILLER = 'ca1ac004-0000-4000-8000-000000000003';
export const CONTRAT_PRODUIT = 'ca1ac004-0000-4000-8000-000000000004';
export const CONTRAT_DATE_EFFET = 'ca1ac004-0000-4000-8000-000000000005';
export const CONTRAT_PRIME_INITIALE = 'ca1ac004-0000-4000-8000-000000000006';
export const CONTRAT_ENCOURS = 'ca1ac004-0000-4000-8000-000000000007';
export const CONTRAT_PART_UC = 'ca1ac004-0000-4000-8000-000000000008';
export const CONTRAT_MODE_GESTION = 'ca1ac004-0000-4000-8000-000000000009';
export const CONTRAT_STATUT = 'ca1ac004-0000-4000-8000-000000000010';
// Pivots de cloisonnement, recopiés depuis le cabinet à la création.
export const CONTRAT_INSPECTEUR = 'ca1ac004-0000-4000-8000-000000000011';
export const CONTRAT_PARTENAIRE_USER = 'ca1ac004-0000-4000-8000-000000000012';

// Encours mensuel
export const ENCOURS_LIBELLE = 'ca1ac005-0000-4000-8000-000000000001';
export const ENCOURS_MOIS = 'ca1ac005-0000-4000-8000-000000000002';
export const ENCOURS_CABINET = 'ca1ac005-0000-4000-8000-000000000003';
export const ENCOURS_PRODUIT = 'ca1ac005-0000-4000-8000-000000000004';
export const ENCOURS_COLLECTE_BRUTE = 'ca1ac005-0000-4000-8000-000000000005';
export const ENCOURS_RACHATS = 'ca1ac005-0000-4000-8000-000000000006';
export const ENCOURS_COLLECTE_NETTE = 'ca1ac005-0000-4000-8000-000000000007';
export const ENCOURS_FIN_MOIS = 'ca1ac005-0000-4000-8000-000000000008';
// Dénormalisés depuis le cabinet et le produit pour permettre les agrégations
// du tableau de bord, qui ne peuvent pas traverser une relation.
export const ENCOURS_REGION = 'ca1ac005-0000-4000-8000-000000000009';
export const ENCOURS_FAMILLE = 'ca1ac005-0000-4000-8000-000000000010';
export const ENCOURS_INSPECTEUR = 'ca1ac005-0000-4000-8000-000000000011';
export const ENCOURS_PARTENAIRE_USER = 'ca1ac005-0000-4000-8000-000000000012';

// Campagne d'animation
export const CAMPAGNE_NOM = 'ca1ac006-0000-4000-8000-000000000001';
export const CAMPAGNE_TYPE = 'ca1ac006-0000-4000-8000-000000000002';
export const CAMPAGNE_DATE_DEBUT = 'ca1ac006-0000-4000-8000-000000000003';
export const CAMPAGNE_DATE_FIN = 'ca1ac006-0000-4000-8000-000000000004';
export const CAMPAGNE_BUDGET = 'ca1ac006-0000-4000-8000-000000000005';
export const CAMPAGNE_OBJECTIF_COLLECTE =
  'ca1ac006-0000-4000-8000-000000000006';
export const CAMPAGNE_REGION_CIBLE = 'ca1ac006-0000-4000-8000-000000000007';
export const CAMPAGNE_STATUT = 'ca1ac006-0000-4000-8000-000000000008';
export const CAMPAGNE_PARTICIPATIONS = 'ca1ac006-0000-4000-8000-000000000010';

// Participation à une campagne
export const PARTICIPATION_LIBELLE = 'ca1ac007-0000-4000-8000-000000000001';
export const PARTICIPATION_CAMPAGNE = 'ca1ac007-0000-4000-8000-000000000002';
export const PARTICIPATION_CABINET = 'ca1ac007-0000-4000-8000-000000000003';
export const PARTICIPATION_STATUT = 'ca1ac007-0000-4000-8000-000000000004';
export const PARTICIPATION_COLLECTE_90J =
  'ca1ac007-0000-4000-8000-000000000005';

// Visite / compte rendu
export const VISITE_OBJET = 'ca1ac008-0000-4000-8000-000000000001';
export const VISITE_CABINET = 'ca1ac008-0000-4000-8000-000000000002';
export const VISITE_INTERLOCUTEUR = 'ca1ac008-0000-4000-8000-000000000003';
export const VISITE_INSPECTEUR = 'ca1ac008-0000-4000-8000-000000000004';
export const VISITE_DATE = 'ca1ac008-0000-4000-8000-000000000005';
export const VISITE_CANAL = 'ca1ac008-0000-4000-8000-000000000006';
export const VISITE_COMPTE_RENDU = 'ca1ac008-0000-4000-8000-000000000007';
export const VISITE_SYNTHESE_IA = 'ca1ac008-0000-4000-8000-000000000008';
export const VISITE_PROCHAINE_ACTION = 'ca1ac008-0000-4000-8000-000000000009';
export const VISITE_DATE_PROCHAINE_ACTION =
  'ca1ac008-0000-4000-8000-000000000010';

// ---------------------------------------------------------------------------
// Phase 2: réseau salarié
//
// Trois codes reviennent sur presque tous les objets: `codeAgence`,
// `matriculeConseiller` et `regionCommerciale`. Ce sont des dénormalisations, recopiées
// depuis le parent à l'écriture. Elles existent parce qu'un prédicat de cloisonnement
// compare un champ de l'enregistrement à une valeur portée par le membre connecté et ne
// sait pas traverser une relation: l'organigramme doit donc être projeté sur chaque ligne.
// ---------------------------------------------------------------------------

// Agence
export const AGENCE_NOM = 'ca1ac009-0000-4000-8000-000000000001';
export const AGENCE_CODE = 'ca1ac009-0000-4000-8000-000000000002';
export const AGENCE_ADRESSE = 'ca1ac009-0000-4000-8000-000000000003';
export const AGENCE_REGION = 'ca1ac009-0000-4000-8000-000000000004';
export const AGENCE_TYPE = 'ca1ac009-0000-4000-8000-000000000005';
export const AGENCE_STATUT = 'ca1ac009-0000-4000-8000-000000000006';
export const AGENCE_DATE_OUVERTURE = 'ca1ac009-0000-4000-8000-000000000007';
export const AGENCE_EFFECTIF_CIBLE = 'ca1ac009-0000-4000-8000-000000000008';
export const AGENCE_DIRECTEUR_REGIONAL = 'ca1ac009-0000-4000-8000-000000000009';
export const AGENCE_RESPONSABLE = 'ca1ac009-0000-4000-8000-000000000010';
export const AGENCE_COLLABORATEURS = 'ca1ac009-0000-4000-8000-000000000020';
export const AGENCE_CLIENTS = 'ca1ac009-0000-4000-8000-000000000021';
export const AGENCE_ENTRETIENS = 'ca1ac009-0000-4000-8000-000000000022';
export const AGENCE_CONTRATS = 'ca1ac009-0000-4000-8000-000000000023';
export const AGENCE_OPPORTUNITES = 'ca1ac009-0000-4000-8000-000000000024';
export const AGENCE_ENCOURS_MENSUELS = 'ca1ac009-0000-4000-8000-000000000025';

// Collaborateur salarié
export const COLLABORATEUR_NOM = 'ca1ac00a-0000-4000-8000-000000000001';
export const COLLABORATEUR_IDENTITE = 'ca1ac00a-0000-4000-8000-000000000002';
export const COLLABORATEUR_MATRICULE = 'ca1ac00a-0000-4000-8000-000000000003';
export const COLLABORATEUR_EMAIL_PRO = 'ca1ac00a-0000-4000-8000-000000000004';
export const COLLABORATEUR_FONCTION = 'ca1ac00a-0000-4000-8000-000000000005';
export const COLLABORATEUR_DATE_ENTREE = 'ca1ac00a-0000-4000-8000-000000000006';
export const COLLABORATEUR_STATUT = 'ca1ac00a-0000-4000-8000-000000000007';
export const COLLABORATEUR_REGION = 'ca1ac00a-0000-4000-8000-000000000008';
export const COLLABORATEUR_CODE_AGENCE = 'ca1ac00a-0000-4000-8000-000000000009';
export const COLLABORATEUR_MATRICULE_MANAGER =
  'ca1ac00a-0000-4000-8000-000000000010';
export const COLLABORATEUR_AGENCE = 'ca1ac00a-0000-4000-8000-000000000011';
export const COLLABORATEUR_MANAGER = 'ca1ac00a-0000-4000-8000-000000000012';
export const COLLABORATEUR_UTILISATEUR = 'ca1ac00a-0000-4000-8000-000000000013';
export const COLLABORATEUR_EQUIPE = 'ca1ac00a-0000-4000-8000-000000000020';
export const COLLABORATEUR_CLIENTS = 'ca1ac00a-0000-4000-8000-000000000021';
export const COLLABORATEUR_ENTRETIENS = 'ca1ac00a-0000-4000-8000-000000000022';
export const COLLABORATEUR_CONTRATS = 'ca1ac00a-0000-4000-8000-000000000023';
export const COLLABORATEUR_OPPORTUNITES =
  'ca1ac00a-0000-4000-8000-000000000024';
export const COLLABORATEUR_ENCOURS_MENSUELS =
  'ca1ac00a-0000-4000-8000-000000000025';

// Client final (épargnant). Objet dédié et non `person`, qui porte déjà le conseiller
// chez un cabinet CGP: séparer les deux populations par une permission d'objet fonctionne
// sans licence, là où les séparer dans un objet unique exigerait un prédicat.
export const CLIENT_NOM = 'ca1ac00b-0000-4000-8000-000000000001';
export const CLIENT_IDENTITE = 'ca1ac00b-0000-4000-8000-000000000002';
export const CLIENT_REFERENCE = 'ca1ac00b-0000-4000-8000-000000000003';
export const CLIENT_EMAILS = 'ca1ac00b-0000-4000-8000-000000000004';
export const CLIENT_TELEPHONES = 'ca1ac00b-0000-4000-8000-000000000005';
export const CLIENT_ADRESSE = 'ca1ac00b-0000-4000-8000-000000000006';
export const CLIENT_DATE_NAISSANCE = 'ca1ac00b-0000-4000-8000-000000000007';
export const CLIENT_SEGMENT = 'ca1ac00b-0000-4000-8000-000000000008';
export const CLIENT_STATUT_RELATION = 'ca1ac00b-0000-4000-8000-000000000009';
export const CLIENT_ORIGINE = 'ca1ac00b-0000-4000-8000-000000000010';
export const CLIENT_ENCOURS_TOTAL = 'ca1ac00b-0000-4000-8000-000000000011';
export const CLIENT_DATE_DERNIER_ENTRETIEN =
  'ca1ac00b-0000-4000-8000-000000000012';
export const CLIENT_CONSENTEMENT_RGPD = 'ca1ac00b-0000-4000-8000-000000000013';
export const CLIENT_DATE_CONSENTEMENT = 'ca1ac00b-0000-4000-8000-000000000014';
export const CLIENT_CONSEILLER = 'ca1ac00b-0000-4000-8000-000000000015';
export const CLIENT_AGENCE = 'ca1ac00b-0000-4000-8000-000000000016';
export const CLIENT_CODE_AGENCE = 'ca1ac00b-0000-4000-8000-000000000017';
export const CLIENT_MATRICULE_CONSEILLER =
  'ca1ac00b-0000-4000-8000-000000000018';
export const CLIENT_REGION = 'ca1ac00b-0000-4000-8000-000000000019';
export const CLIENT_ENTRETIENS = 'ca1ac00b-0000-4000-8000-000000000020';
export const CLIENT_CONTRATS = 'ca1ac00b-0000-4000-8000-000000000021';
export const CLIENT_OPPORTUNITES = 'ca1ac00b-0000-4000-8000-000000000022';

// Entretien client. Distinct de la visite, qui est l'animation d'un cabinet par un
// inspecteur: droits, cloisonnement et durée de conservation n'ont rien à voir.
export const ENTRETIEN_OBJET = 'ca1ac00c-0000-4000-8000-000000000001';
export const ENTRETIEN_DATE = 'ca1ac00c-0000-4000-8000-000000000002';
export const ENTRETIEN_CANAL = 'ca1ac00c-0000-4000-8000-000000000003';
export const ENTRETIEN_TYPE = 'ca1ac00c-0000-4000-8000-000000000004';
export const ENTRETIEN_COMPTE_RENDU = 'ca1ac00c-0000-4000-8000-000000000005';
export const ENTRETIEN_SYNTHESE_IA = 'ca1ac00c-0000-4000-8000-000000000006';
export const ENTRETIEN_PROCHAINE_ACTION = 'ca1ac00c-0000-4000-8000-000000000007';
export const ENTRETIEN_DATE_PROCHAINE_ACTION =
  'ca1ac00c-0000-4000-8000-000000000008';
export const ENTRETIEN_DOCUMENT_CONSEIL = 'ca1ac00c-0000-4000-8000-000000000009';
export const ENTRETIEN_CLIENT = 'ca1ac00c-0000-4000-8000-000000000011';
export const ENTRETIEN_COLLABORATEUR = 'ca1ac00c-0000-4000-8000-000000000012';
export const ENTRETIEN_AGENCE = 'ca1ac00c-0000-4000-8000-000000000013';
export const ENTRETIEN_CODE_AGENCE = 'ca1ac00c-0000-4000-8000-000000000014';
export const ENTRETIEN_MATRICULE_CONSEILLER =
  'ca1ac00c-0000-4000-8000-000000000015';
export const ENTRETIEN_REGION = 'ca1ac00c-0000-4000-8000-000000000016';

// Extensions du contrat: le même objet porte la production des deux réseaux, distinguée
// par `canalDistribution`. Un contrat CGP a un cabinet, un contrat salarié un client.
export const CONTRAT_CANAL = 'ca1ac004-0000-4000-8000-000000000013';
export const CONTRAT_CLIENT = 'ca1ac004-0000-4000-8000-000000000014';
export const CONTRAT_CONSEILLER_SALARIE =
  'ca1ac004-0000-4000-8000-000000000015';
export const CONTRAT_AGENCE = 'ca1ac004-0000-4000-8000-000000000016';
export const CONTRAT_CODE_AGENCE = 'ca1ac004-0000-4000-8000-000000000017';
export const CONTRAT_MATRICULE_CONSEILLER =
  'ca1ac004-0000-4000-8000-000000000018';
export const CONTRAT_REGION = 'ca1ac004-0000-4000-8000-000000000019';

// Extensions de l'encours mensuel. La table de faits reste unique pour les deux réseaux,
// ce qui permet au tableau de bord existant de les couvrir sans refonte.
export const ENCOURS_CANAL = 'ca1ac005-0000-4000-8000-000000000013';
export const ENCOURS_AGENCE = 'ca1ac005-0000-4000-8000-000000000014';
export const ENCOURS_COLLABORATEUR = 'ca1ac005-0000-4000-8000-000000000015';
export const ENCOURS_CODE_AGENCE = 'ca1ac005-0000-4000-8000-000000000016';
export const ENCOURS_MATRICULE_CONSEILLER =
  'ca1ac005-0000-4000-8000-000000000017';

// Extensions de l'opportunité (objet standard `opportunity`). On réutilise le pipeline
// standard plutôt que de créer un objet: montant, date de clôture et kanban sont déjà là.
// `etapeSouscription` est un champ propre, pour ne pas toucher aux options de `stage`.
export const OPPORTUNITE_TYPE_PIPELINE = 'ca1ac0f0-0000-4000-8000-000000000001';
export const OPPORTUNITE_ETAPE = 'ca1ac0f0-0000-4000-8000-000000000002';
export const OPPORTUNITE_CLIENT = 'ca1ac0f0-0000-4000-8000-000000000003';
export const OPPORTUNITE_CONSEILLER = 'ca1ac0f0-0000-4000-8000-000000000004';
export const OPPORTUNITE_AGENCE = 'ca1ac0f0-0000-4000-8000-000000000005';
export const OPPORTUNITE_CODE_AGENCE = 'ca1ac0f0-0000-4000-8000-000000000006';
export const OPPORTUNITE_MATRICULE_CONSEILLER =
  'ca1ac0f0-0000-4000-8000-000000000007';
export const OPPORTUNITE_REGION = 'ca1ac0f0-0000-4000-8000-000000000008';

// Nouvelles relations inverses portées par le membre du workspace.
export const MEMBER_AGENCES_DIRIGEES = 'ca1ac0e0-0000-4000-8000-000000000017';
export const MEMBER_AGENCES_ANIMEES = 'ca1ac0e0-0000-4000-8000-000000000018';
export const MEMBER_COLLABORATEURS = 'ca1ac0e0-0000-4000-8000-000000000019';

// ---------------------------------------------------------------------------
// Objectifs et rémunération variable
//
// `objectif` porte la cible ET le réalisé. Twenty n'a ni champ formule ni rollup (25
// types de champs, aucun des deux), donc un taux d'atteinte ne peut pas être calculé à
// l'affichage: il doit être matérialisé par un traitement, sans quoi il ne remonterait
// dans aucun agrégat, aucun tri, aucun kanban et aucune alerte.
// ---------------------------------------------------------------------------

export const OBJECTIF_LIBELLE = 'ca1ac00d-0000-4000-8000-000000000001';
export const OBJECTIF_NIVEAU = 'ca1ac00d-0000-4000-8000-000000000002';
export const OBJECTIF_INDICATEUR = 'ca1ac00d-0000-4000-8000-000000000003';
export const OBJECTIF_PERIODICITE = 'ca1ac00d-0000-4000-8000-000000000004';
export const OBJECTIF_MOIS_DEBUT = 'ca1ac00d-0000-4000-8000-000000000005';
export const OBJECTIF_MOIS_FIN = 'ca1ac00d-0000-4000-8000-000000000006';
export const OBJECTIF_CANAL = 'ca1ac00d-0000-4000-8000-000000000007';
export const OBJECTIF_CIBLE_MONTANT = 'ca1ac00d-0000-4000-8000-000000000008';
export const OBJECTIF_REALISE_MONTANT = 'ca1ac00d-0000-4000-8000-000000000009';
export const OBJECTIF_TAUX_ATTEINTE = 'ca1ac00d-0000-4000-8000-000000000010';
export const OBJECTIF_ECART = 'ca1ac00d-0000-4000-8000-000000000011';
export const OBJECTIF_STATUT = 'ca1ac00d-0000-4000-8000-000000000012';
export const OBJECTIF_DATE_CALCUL = 'ca1ac00d-0000-4000-8000-000000000013';
export const OBJECTIF_POIDS_VARIABLE = 'ca1ac00d-0000-4000-8000-000000000014';
export const OBJECTIF_COLLABORATEUR = 'ca1ac00d-0000-4000-8000-000000000015';
export const OBJECTIF_AGENCE = 'ca1ac00d-0000-4000-8000-000000000016';
export const OBJECTIF_CODE_AGENCE = 'ca1ac00d-0000-4000-8000-000000000017';
export const OBJECTIF_MATRICULE_CONSEILLER =
  'ca1ac00d-0000-4000-8000-000000000018';
export const OBJECTIF_REGION = 'ca1ac00d-0000-4000-8000-000000000019';

export const REMUNERATION_LIBELLE = 'ca1ac00e-0000-4000-8000-000000000001';
export const REMUNERATION_PERIODICITE = 'ca1ac00e-0000-4000-8000-000000000002';
export const REMUNERATION_MOIS_DEBUT = 'ca1ac00e-0000-4000-8000-000000000003';
export const REMUNERATION_MOIS_FIN = 'ca1ac00e-0000-4000-8000-000000000004';
export const REMUNERATION_TAUX_PONDERE = 'ca1ac00e-0000-4000-8000-000000000005';
export const REMUNERATION_BASE = 'ca1ac00e-0000-4000-8000-000000000006';
export const REMUNERATION_MONTANT = 'ca1ac00e-0000-4000-8000-000000000007';
export const REMUNERATION_CHALLENGE = 'ca1ac00e-0000-4000-8000-000000000008';
export const REMUNERATION_STATUT = 'ca1ac00e-0000-4000-8000-000000000009';
export const REMUNERATION_DATE_PAIEMENT =
  'ca1ac00e-0000-4000-8000-000000000010';
export const REMUNERATION_COMMENTAIRE = 'ca1ac00e-0000-4000-8000-000000000011';
export const REMUNERATION_COLLABORATEUR =
  'ca1ac00e-0000-4000-8000-000000000012';
export const REMUNERATION_AGENCE = 'ca1ac00e-0000-4000-8000-000000000013';
export const REMUNERATION_CODE_AGENCE = 'ca1ac00e-0000-4000-8000-000000000014';
export const REMUNERATION_MATRICULE_CONSEILLER =
  'ca1ac00e-0000-4000-8000-000000000015';
export const REMUNERATION_REGION = 'ca1ac00e-0000-4000-8000-000000000016';

export const COLLABORATEUR_OBJECTIFS = 'ca1ac00a-0000-4000-8000-000000000026';
export const COLLABORATEUR_REMUNERATIONS =
  'ca1ac00a-0000-4000-8000-000000000027';
export const AGENCE_OBJECTIFS = 'ca1ac009-0000-4000-8000-000000000026';
export const AGENCE_REMUNERATIONS = 'ca1ac009-0000-4000-8000-000000000027';

// ---------------------------------------------------------------------------
// Self-service CGP: demandes, conformité déposée, sollicitations, rétrocessions
//
// Les pièces ne passent pas par l'objet standard `attachment`: ses permissions sont
// globales et un prédicat ne remonte pas jusqu'à l'enregistrement cible, donc ouvrir
// l'écriture d'attachment à un cabinet lui ouvrirait toutes les pièces du workspace.
// Les champs FILES portés par la ligne héritent au contraire de son cloisonnement.
// ---------------------------------------------------------------------------

// Demande d'entrée ou d'évolution d'un distributeur. Un seul objet, discriminé par
// `typeDemande`: cycle de vie, acteurs et vues sont les mêmes pour un agrément, une
// convention ou une habilitation produit.
export const DEMANDE_REFERENCE = 'ca1ac00f-0000-4000-8000-000000000001';
export const DEMANDE_TYPE = 'ca1ac00f-0000-4000-8000-000000000002';
export const DEMANDE_STATUT = 'ca1ac00f-0000-4000-8000-000000000003';
export const DEMANDE_SOURCE = 'ca1ac00f-0000-4000-8000-000000000004';
export const DEMANDE_DATE_SOUMISSION = 'ca1ac00f-0000-4000-8000-000000000005';
export const DEMANDE_DATE_DECISION = 'ca1ac00f-0000-4000-8000-000000000006';
export const DEMANDE_RAISON_SOCIALE = 'ca1ac00f-0000-4000-8000-000000000007';
export const DEMANDE_NUMERO_ORIAS = 'ca1ac00f-0000-4000-8000-000000000008';
export const DEMANDE_EMAIL_CONTACT = 'ca1ac00f-0000-4000-8000-000000000009';
export const DEMANDE_TELEPHONE_CONTACT =
  'ca1ac00f-0000-4000-8000-000000000010';
export const DEMANDE_REGION = 'ca1ac00f-0000-4000-8000-000000000011';
export const DEMANDE_GAMMES = 'ca1ac00f-0000-4000-8000-000000000012';
// Deux champs de texte et non un seul: `messageAuCabinet` est rendu au CGP, la note
// d'instruction lui est masquée par une permission de champ. Masquer est plus sûr que
// compter sur la discipline de saisie dans un champ unique.
export const DEMANDE_MESSAGE_CABINET = 'ca1ac00f-0000-4000-8000-000000000013';
export const DEMANDE_NOTE_INSTRUCTION = 'ca1ac00f-0000-4000-8000-000000000014';
export const DEMANDE_MOTIF_REFUS = 'ca1ac00f-0000-4000-8000-000000000015';
export const DEMANDE_PIECES = 'ca1ac00f-0000-4000-8000-000000000016';
export const DEMANDE_DONNEES_BRUTES = 'ca1ac00f-0000-4000-8000-000000000017';
export const DEMANDE_CABINET = 'ca1ac00f-0000-4000-8000-000000000018';
export const DEMANDE_PARTENAIRE_USER = 'ca1ac00f-0000-4000-8000-000000000019';
export const DEMANDE_INSPECTEUR = 'ca1ac00f-0000-4000-8000-000000000020';
export const DEMANDE_CONVENTION_ISSUE = 'ca1ac00f-0000-4000-8000-000000000021';
export const DEMANDE_HABILITATION_ISSUE =
  'ca1ac00f-0000-4000-8000-000000000022';

// Sollicitation: le flux courant de la relation cabinet, à SLA et volumétrie sans
// rapport avec ceux d'une demande, d'où un objet distinct.
export const SOLLICITATION_REFERENCE = 'ca1ac010-0000-4000-8000-000000000001';
export const SOLLICITATION_TYPE = 'ca1ac010-0000-4000-8000-000000000002';
export const SOLLICITATION_OBJET = 'ca1ac010-0000-4000-8000-000000000003';
export const SOLLICITATION_MESSAGE = 'ca1ac010-0000-4000-8000-000000000004';
export const SOLLICITATION_STATUT = 'ca1ac010-0000-4000-8000-000000000005';
export const SOLLICITATION_PRIORITE = 'ca1ac010-0000-4000-8000-000000000006';
export const SOLLICITATION_DATE_OUVERTURE =
  'ca1ac010-0000-4000-8000-000000000007';
export const SOLLICITATION_DATE_ECHEANCE =
  'ca1ac010-0000-4000-8000-000000000008';
export const SOLLICITATION_DATE_RESOLUTION =
  'ca1ac010-0000-4000-8000-000000000009';
export const SOLLICITATION_HORS_SLA = 'ca1ac010-0000-4000-8000-000000000010';
export const SOLLICITATION_REPONSE = 'ca1ac010-0000-4000-8000-000000000011';
export const SOLLICITATION_REGION = 'ca1ac010-0000-4000-8000-000000000012';
export const SOLLICITATION_CABINET = 'ca1ac010-0000-4000-8000-000000000013';
export const SOLLICITATION_PARTENAIRE_USER =
  'ca1ac010-0000-4000-8000-000000000014';
export const SOLLICITATION_INSPECTEUR = 'ca1ac010-0000-4000-8000-000000000015';
export const SOLLICITATION_CAMPAGNE = 'ca1ac010-0000-4000-8000-000000000016';

// Rétrocession: symétrique d'`encoursMensuel` côté commissions, alimentée par le SI.
export const RETROCESSION_LIBELLE = 'ca1ac011-0000-4000-8000-000000000001';
export const RETROCESSION_MOIS = 'ca1ac011-0000-4000-8000-000000000002';
export const RETROCESSION_ASSIETTE = 'ca1ac011-0000-4000-8000-000000000003';
export const RETROCESSION_TAUX = 'ca1ac011-0000-4000-8000-000000000004';
export const RETROCESSION_MONTANT_BRUT = 'ca1ac011-0000-4000-8000-000000000005';
export const RETROCESSION_MONTANT_NET = 'ca1ac011-0000-4000-8000-000000000006';
export const RETROCESSION_STATUT = 'ca1ac011-0000-4000-8000-000000000007';
export const RETROCESSION_DATE_PAIEMENT =
  'ca1ac011-0000-4000-8000-000000000008';
export const RETROCESSION_REFERENCE_REGLEMENT =
  'ca1ac011-0000-4000-8000-000000000009';
export const RETROCESSION_REGION = 'ca1ac011-0000-4000-8000-000000000010';
export const RETROCESSION_CABINET = 'ca1ac011-0000-4000-8000-000000000011';
export const RETROCESSION_PRODUIT = 'ca1ac011-0000-4000-8000-000000000012';
export const RETROCESSION_PARTENAIRE_USER =
  'ca1ac011-0000-4000-8000-000000000013';
export const RETROCESSION_INSPECTEUR = 'ca1ac011-0000-4000-8000-000000000014';

// Extensions de l'habilitation: elle devient le support de la conformité déclarative.
// Pas d'objet `documentConformite` séparé, un document de conformité est l'habilitation
// elle-même avec sa pièce et son circuit de validation.
export const HABILITATION_FICHIER = 'ca1ac002-0000-4000-8000-000000000009';
export const HABILITATION_STATUT_VALIDATION =
  'ca1ac002-0000-4000-8000-000000000010';
export const HABILITATION_DATE_DEPOT = 'ca1ac002-0000-4000-8000-000000000011';
export const HABILITATION_COMMENTAIRE_VALIDATION =
  'ca1ac002-0000-4000-8000-000000000012';
export const HABILITATION_DEPOSE_PAR = 'ca1ac002-0000-4000-8000-000000000013';
// Pivot de cloisonnement, recopié depuis le cabinet: sans lui le partenaire ne peut pas
// être ramené à ses propres pièces, un prédicat ne traversant pas la relation cabinet.
export const HABILITATION_PARTENAIRE_USER =
  'ca1ac002-0000-4000-8000-000000000014';
export const HABILITATION_REGION = 'ca1ac002-0000-4000-8000-000000000015';
export const HABILITATION_DEMANDE = 'ca1ac002-0000-4000-8000-000000000016';

// Relations inverses portées par les objets déjà en place.
export const COMPANY_DEMANDES = 'ca1ac0c0-0000-4000-8000-000000000016';
export const COMPANY_SOLLICITATIONS = 'ca1ac0c0-0000-4000-8000-000000000017';
export const COMPANY_RETROCESSIONS = 'ca1ac0c0-0000-4000-8000-000000000018';
export const CONVENTION_DEMANDE = 'ca1ac001-0000-4000-8000-000000000008';
export const PRODUIT_RETROCESSIONS = 'ca1ac003-0000-4000-8000-000000000012';
export const CAMPAGNE_SOLLICITATIONS = 'ca1ac006-0000-4000-8000-000000000011';

export const MEMBER_DEMANDES_PARTENAIRE = 'ca1ac0e0-0000-4000-8000-000000000020';
export const MEMBER_DEMANDES_INSTRUITES = 'ca1ac0e0-0000-4000-8000-000000000021';
export const MEMBER_SOLLICITATIONS_PARTENAIRE =
  'ca1ac0e0-0000-4000-8000-000000000022';
export const MEMBER_SOLLICITATIONS_ASSIGNEES =
  'ca1ac0e0-0000-4000-8000-000000000023';
export const MEMBER_RETROCESSIONS_PARTENAIRE =
  'ca1ac0e0-0000-4000-8000-000000000024';
export const MEMBER_RETROCESSIONS_INSPECTEES =
  'ca1ac0e0-0000-4000-8000-000000000025';
export const MEMBER_HABILITATIONS_DEPOSEES =
  'ca1ac0e0-0000-4000-8000-000000000026';
export const MEMBER_HABILITATIONS_PARTENAIRE =
  'ca1ac0e0-0000-4000-8000-000000000027';

// Pivots de cloisonnement de la convention et de la participation. Le rôle Partenaire
// écrit sur la participation et lit sa convention: sans champ porté par la ligne, aucun
// prédicat ne peut les ramener à leur cabinet et les deux objets restaient visibles de
// tous les partenaires.
export const CONVENTION_PARTENAIRE_USER =
  'ca1ac001-0000-4000-8000-000000000009';
export const PARTICIPATION_PARTENAIRE_USER =
  'ca1ac007-0000-4000-8000-000000000006';
export const MEMBER_CONVENTIONS_PARTENAIRE =
  'ca1ac0e0-0000-4000-8000-000000000028';
export const MEMBER_PARTICIPATIONS_PARTENAIRE =
  'ca1ac0e0-0000-4000-8000-000000000029';
