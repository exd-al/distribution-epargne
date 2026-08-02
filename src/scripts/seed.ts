// Jeu de démonstration du vertical Distribution Épargne.
// Idempotent: chaque enregistrement porte un identifiant dérivé de sa clé naturelle
// et les mutations sont appelées avec `upsert: true`. Rejouer le script met à jour
// les enregistrements existants au lieu d'en créer de nouveaux.
//
//   npx twenty dev        # synchronise le manifeste
//   npm run seed
//
// Les inspecteurs régionaux et les utilisateurs partenaires sont tirés des membres
// existants du workspace. Pour la démonstration du cloisonnement, invitez au moins
// trois utilisateurs puis relancez le seed.

import { config } from 'dotenv';
config({ path: process.env.ENV_FILE ?? '.env.local' });

import {
  PRODUITS,
  buildAgences,
  buildCabinets,
  buildClientsFinaux,
  buildCollaborateurs,
  buildContratsSalaries,
  buildEncoursSalaries,
  buildEntretiens,
  buildObjectifs,
  buildOpportunitesSalariees,
  buildRemunerations,
  conseillersSalaries,
  buildCampagnes,
  buildContrats,
  buildConventions,
  buildEncours,
  buildHabilitations,
  buildMois,
  buildOpportunites,
  buildParticipations,
  buildVisites,
  buildConseillers,
  buildDemandes,
  buildRetrocessions,
  buildSollicitations,
  statutValidationPiece,
  euros,
  stableId,
} from './demo-data';
import {
  PAGE_LAYOUT_PERFORMANCE,
  PAGE_LAYOUT_PILOTAGE,
  PAGE_LAYOUT_PILOTAGE_CGP,
} from 'src/constants/view-ids';
import { REGIONS } from 'src/constants/universal-identifiers';

import { coreFetch, createRecords } from './twenty-core-client';
import { metadataFetch, requireEnv } from './twenty-metadata-client';

const REFERENCE = new Date(
  Date.UTC(
    new Date().getUTCFullYear(),
    new Date().getUTCMonth(),
    new Date().getUTCDate(),
  ),
);

const decalerJours = (jours: number): string => {
  const date = new Date(REFERENCE);
  date.setUTCDate(date.getUTCDate() - jours);

  return date.toISOString().slice(0, 10);
};

const decalerHeures = (heures: number): string => {
  const date = new Date(REFERENCE);
  date.setUTCHours(date.getUTCHours() - heures);

  return date.toISOString();
};

const main = async () => {
  const baseUrl = requireEnv('TWENTY_API_URL').replace(/\/$/, '');
  const apiKey = requireEnv('TWENTY_API_KEY');
  const coreUrl = `${baseUrl}/graphql`;

  console.log(`[seed] cible: ${coreUrl}`);

  const membresData = await coreFetch<{
    workspaceMembers: { edges: { node: { id: string; name: { firstName: string; lastName: string } } }[] };
  }>(
    coreUrl,
    apiKey,
    // Tri explicite: le dernier membre joue le partenaire CGP, il ne faut pas que ce
    // rôle change d'une exécution à l'autre au gré de l'ordre par défaut.
    `{ workspaceMembers(first: 50, orderBy: [{ name: { lastName: AscNullsLast } }]) {
      edges { node { id name { firstName lastName } } }
    } }`,
  );

  const membres = membresData.workspaceMembers.edges.map((edge) => edge.node);

  if (membres.length === 0) {
    throw new Error("Aucun membre dans le workspace, impossible d'affecter les inspecteurs.");
  }

  console.log(
    `[seed] ${membres.length} membre(s) du workspace: ${membres
      .map((membre) => `${membre.name.firstName} ${membre.name.lastName}`)
      .join(', ')}`,
  );

  // Le dernier membre joue le partenaire CGP, les trois précédents les personas du
  // réseau salarié, les autres se partagent l'animation régionale. Un membre ne peut
  // porter qu'un rôle: ces quatre-là sont donc retirés du vivier des inspecteurs.
  const membrePartenaire = membres[membres.length - 1];
  const personasSalaries = membres.length >= 5 ? membres.slice(-4, -1) : [];
  const inspecteurs =
    membres.length > 1 ? membres.slice(0, -1 - personasSalaries.length) : membres;
  // Un cabinet Or et actif, pour que le portail partenaire ait de la matière.
  const cabinetPartenaireIndex = 1;

  const cabinets = buildCabinets();
  const conseillers = buildConseillers(cabinets);
  const moisListe = buildMois(REFERENCE);
  const encours = buildEncours(cabinets, moisListe);
  const contrats = buildContrats(cabinets, conseillers, REFERENCE);
  const habilitations = buildHabilitations(cabinets, conseillers, REFERENCE);
  const campagnes = buildCampagnes(REFERENCE);
  const participations = buildParticipations(campagnes, cabinets);
  const visites = buildVisites(cabinets, conseillers, REFERENCE);
  const opportunites = buildOpportunites(cabinets, REFERENCE);
  const conventions = buildConventions(cabinets, REFERENCE);

  const agences = buildAgences();
  const collaborateurs = buildCollaborateurs(agences);
  const clients = buildClientsFinaux(collaborateurs, agences);
  const entretiens = buildEntretiens(clients, REFERENCE);
  const contratsSalaries = buildContratsSalaries(clients, REFERENCE);
  const opportunitesSalariees = buildOpportunitesSalariees(clients, REFERENCE);
  const encoursSalaries = buildEncoursSalaries(agences, collaborateurs, moisListe);
  const objectifs = buildObjectifs(
    collaborateurs,
    agences,
    contratsSalaries,
    encoursSalaries,
    REFERENCE,
  );
  const remunerations = buildRemunerations(objectifs, collaborateurs);

  const demandes = buildDemandes(cabinets, cabinetPartenaireIndex);
  const sollicitations = buildSollicitations(
    cabinets,
    campagnes,
    48,
    cabinetPartenaireIndex,
  );
  const retrocessions = buildRetrocessions(encours, cabinets);

  const inspecteurPourCabinet = (index: number) =>
    inspecteurs[index % inspecteurs.length].id;

  const cabinetIndexParKey = new Map(
    cabinets.map((cabinet, index) => [cabinet.key, index]),
  );

  const partenaireUserPourCabinet = (cabinetKey: string) =>
    cabinetIndexParKey.get(cabinetKey) === cabinetPartenaireIndex
      ? membrePartenaire.id
      : null;

  const regionParCabinetKey = new Map(
    cabinets.map((cabinet) => [cabinet.key, cabinet.region]),
  );

  const inspecteurPourRegion = (region: string) =>
    inspecteurs[
      REGIONS.findIndex((entree) => entree.value === region) % inspecteurs.length
    ].id;

  await createRecords(
    coreUrl,
    apiKey,
    'Produits',
    'ProduitCreateInput',
    PRODUITS.map((produit) => ({
      id: stableId(`produit-${produit.code}`),
      nom: produit.nom,
      codeProduit: produit.code,
      famille: produit.famille,
      gamme: produit.gamme,
      tauxRetrocession: produit.taux,
      statut: 'COMMERCIALISE',
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Companies',
    'CompanyCreateInput',
    cabinets.map((cabinet, index) => ({
      id: stableId(cabinet.key),
      name: cabinet.nom,
      domainName: { primaryLinkUrl: `https://www.${cabinet.domaine}` },
      address: {
        addressCity: cabinet.ville,
        addressCountry: 'France',
      },
      numeroOrias: cabinet.numeroOrias,
      segment: cabinet.segment,
      regionCommerciale: cabinet.region,
      statutActivite: cabinet.statutActivite,
      encoursTotal: euros(cabinet.encoursTotal),
      collecteNetteYtd: euros(cabinet.collecteYtd),
      dateDernierContact: decalerJours(cabinet.joursDepuisDernierContact),
      inspecteurRegionalId: inspecteurPourCabinet(index),
      partenaireUserId:
        index === cabinetPartenaireIndex ? membrePartenaire.id : null,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'People',
    'PersonCreateInput',
    conseillers.map((conseiller) => ({
      id: stableId(conseiller.key),
      name: { firstName: conseiller.prenom, lastName: conseiller.nom },
      emails: { primaryEmail: conseiller.email },
      jobTitle: conseiller.fonction,
      companyId: stableId(conseiller.cabinetKey),
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'ConventionsDistribution',
    'ConventionDistributionCreateInput',
    conventions.map((convention) => ({
      id: stableId(convention.key),
      reference: convention.reference,
      cabinetId: stableId(convention.cabinetKey),
      dateSignature: convention.dateSignature,
      dateEcheance: convention.dateEcheance,
      tauxRetrocession: convention.tauxRetrocession,
      gammesAutorisees: convention.gammes,
      statut: convention.statut,
      partenaireUserId: partenaireUserPourCabinet(convention.cabinetKey),
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Habilitations',
    'HabilitationCreateInput',
    habilitations.map((habilitation, index) => {
      const validation = statutValidationPiece(habilitation.type, index);

      return {
        id: stableId(habilitation.key),
        libelle: habilitation.libelle,
        typeHabilitation: habilitation.type,
        cabinetId: stableId(habilitation.cabinetKey),
        conseillerId: habilitation.conseillerKey
          ? stableId(habilitation.conseillerKey)
          : null,
        dateObtention: habilitation.dateObtention,
        dateExpiration: habilitation.dateExpiration,
        statut: habilitation.statut,
        statutValidation: validation,
        dateDepot:
          validation === 'NON_REQUISE'
            ? null
            : decalerHeures(24 * (10 + (index % 40))),
        commentaireValidation:
          validation === 'REJETEE'
            ? 'Attestation illisible, merci de redéposer le document original.'
            : '',
        regionCommerciale: regionParCabinetKey.get(habilitation.cabinetKey) ?? null,
        partenaireUserId: partenaireUserPourCabinet(habilitation.cabinetKey),
        deposeParId: partenaireUserPourCabinet(habilitation.cabinetKey),
      };
    }),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Contrats',
    'ContratCreateInput',
    contrats.map((contrat) => ({
      id: stableId(contrat.key),
      numeroContrat: contrat.numero,
      cabinetId: stableId(contrat.cabinetKey),
      conseillerId: stableId(contrat.conseillerKey),
      produitId: stableId(`produit-${contrat.produitCode}`),
      dateEffet: contrat.dateEffet,
      primeInitiale: euros(contrat.primeInitiale),
      encours: euros(contrat.encours),
      partUC: contrat.partUC,
      modeGestion: contrat.modeGestion,
      statut: contrat.statut,
      inspecteurId: inspecteurPourCabinet(
        cabinetIndexParKey.get(contrat.cabinetKey) ?? 0,
      ),
      partenaireUserId: partenaireUserPourCabinet(contrat.cabinetKey),
    })),
  );

  const familleParCode = new Map<string, string>(
    PRODUITS.map((produit) => [produit.code, produit.famille]),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'EncoursMensuels',
    'EncoursMensuelCreateInput',
    encours.map((ligne) => ({
      id: stableId(ligne.key),
      libelle: `${ligne.mois.annee}-${ligne.mois.mois
        .toString()
        .padStart(2, '0')} ${cabinets.find((cabinet) => cabinet.key === ligne.cabinetKey)?.nom}`,
      mois: ligne.mois.premierJour,
      cabinetId: stableId(ligne.cabinetKey),
      produitId: stableId(`produit-${ligne.produitCode}`),
      collecteBrute: euros(ligne.collecteBrute),
      rachats: euros(ligne.rachats),
      collecteNette: euros(ligne.collecteNette),
      encoursFinMois: euros(ligne.encoursFinMois),
      regionCommerciale: regionParCabinetKey.get(ligne.cabinetKey),
      familleProduit: familleParCode.get(ligne.produitCode),
      inspecteurId: inspecteurPourCabinet(
        cabinetIndexParKey.get(ligne.cabinetKey) ?? 0,
      ),
      partenaireUserId: partenaireUserPourCabinet(ligne.cabinetKey),
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'CampagnesAnimation',
    'CampagneAnimationCreateInput',
    campagnes.map((campagne) => ({
      id: stableId(campagne.key),
      nom: campagne.nom,
      typeCampagne: campagne.type,
      dateDebut: campagne.dateDebut,
      dateFin: campagne.dateFin,
      budget: euros(campagne.budget),
      objectifCollecte: euros(campagne.objectifCollecte),
      regionCible: campagne.region,
      statut: campagne.statut,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'ParticipationsCampagne',
    'ParticipationCampagneCreateInput',
    participations.map((participation) => ({
      id: stableId(participation.key),
      libelle: participation.libelle,
      campagneId: stableId(participation.campagneKey),
      cabinetId: stableId(participation.cabinetKey),
      statutInscription: participation.statut,
      collecte90j: euros(participation.collecte90j),
      partenaireUserId: partenaireUserPourCabinet(participation.cabinetKey),
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Visites',
    'VisiteCreateInput',
    visites.map((visite) => ({
      id: stableId(visite.key),
      objet: visite.objet,
      cabinetId: stableId(visite.cabinetKey),
      interlocuteurId: stableId(visite.conseillerKey),
      inspecteurId: inspecteurPourCabinet(
        cabinetIndexParKey.get(visite.cabinetKey) ?? 0,
      ),
      dateVisite: visite.dateVisite,
      canal: visite.canal,
      compteRendu: visite.compteRendu,
      prochaineAction: visite.prochaineAction || null,
      dateProchaineAction: visite.dateProchaineAction || null,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Opportunities',
    'OpportunityCreateInput',
    opportunites.map((opportunite) => ({
      id: stableId(opportunite.key),
      name: opportunite.nom,
      amount: euros(opportunite.montant),
      closeDate: `${opportunite.dateCloture}T00:00:00.000Z`,
      stage: opportunite.etape,
      companyId: stableId(opportunite.cabinetKey),
    })),
  );

  // Le tableau de bord est une mise en page de type DASHBOARD: il faut un
  // enregistrement Dashboard qui pointe dessus pour qu'il soit consultable.

  // Réseau salarié. L'ordre suit les dépendances: une agence avant ses collaborateurs,
  // un collaborateur avant ses clients.
  await createRecords(
    coreUrl,
    apiKey,
    'Agences',
    'AgenceCreateInput',
    agences.map((agence) => ({
      id: stableId(agence.key),
      nom: agence.nom,
      codeAgence: agence.codeAgence,
      regionCommerciale: agence.region,
      typeAgence: agence.typeAgence,
      statut: agence.statut,
      dateOuverture: agence.dateOuverture,
      effectifCible: agence.effectifCible,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Collaborateurs',
    'CollaborateurCreateInput',
    collaborateurs.map((collaborateur) => ({
      id: stableId(collaborateur.key),
      nomComplet: collaborateur.nomComplet,
      identite: {
        firstName: collaborateur.prenom,
        lastName: collaborateur.nom,
      },
      matricule: collaborateur.matricule,
      emailPro: { primaryEmail: collaborateur.emailPro },
      fonction: collaborateur.fonction,
      regionCommerciale: collaborateur.region,
      codeAgence: collaborateur.codeAgence,
      matriculeManager: collaborateur.matriculeManager,
      dateEntree: collaborateur.dateEntree,
      statut: collaborateur.statut,
      agenceId: collaborateur.agenceKey ? stableId(collaborateur.agenceKey) : null,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'ClientsFinaux',
    'ClientFinalCreateInput',
    clients.map((client) => ({
      id: stableId(client.key),
      nomComplet: client.nomComplet,
      identite: { firstName: client.prenom, lastName: client.nom },
      referenceClient: client.reference,
      emails: { primaryEmail: client.email },
      telephones: {
        primaryPhoneNumber: client.telephone.slice(2),
        primaryPhoneCallingCode: '+33',
        primaryPhoneCountryCode: 'FR',
      },
      dateNaissance: client.dateNaissance,
      segmentPatrimonial: client.segment,
      statutRelation: client.statutRelation,
      origineContact: client.origine,
      encoursTotal: euros(client.encoursTotal),
      dateDernierEntretien: decalerJours(client.joursDepuisDernierEntretien),
      consentementRgpd: true,
      dateConsentement: decalerJours(client.joursDepuisDernierEntretien + 30),
      conseillerSalarieId: stableId(`collaborateur-${client.matriculeConseiller}`),
      agenceId: stableId(client.agenceKey),
      codeAgence: client.codeAgence,
      matriculeConseiller: client.matriculeConseiller,
      regionCommerciale: client.region,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Entretiens',
    'EntretienCreateInput',
    entretiens.map((entretien) => ({
      id: stableId(entretien.key),
      objet: entretien.objet,
      clientFinalId: stableId(entretien.clientKey),
      collaborateurId: stableId(`collaborateur-${entretien.matriculeConseiller}`),
      agenceId: stableId(entretien.agenceKey),
      dateEntretien: entretien.dateEntretien,
      canal: entretien.canal,
      typeEntretien: entretien.typeEntretien,
      compteRendu: entretien.compteRendu,
      prochaineAction: entretien.prochaineAction,
      dateProchaineAction: entretien.dateProchaineAction,
      documentConseilRemis: entretien.documentConseilRemis,
      codeAgence: entretien.codeAgence,
      matriculeConseiller: entretien.matriculeConseiller,
      regionCommerciale: entretien.region,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Contrats',
    'ContratCreateInput',
    contratsSalaries.map((contrat) => ({
      id: stableId(contrat.key),
      numeroContrat: contrat.numero,
      canalDistribution: 'SALARIE',
      clientFinalId: stableId(contrat.clientKey),
      conseillerSalarieId: stableId(`collaborateur-${contrat.matriculeConseiller}`),
      agenceId: stableId(contrat.agenceKey),
      produitId: stableId(`produit-${contrat.produitCode}`),
      dateEffet: contrat.dateEffet,
      primeInitiale: euros(contrat.primeInitiale),
      encours: euros(contrat.encours),
      partUC: contrat.partUC,
      modeGestion: contrat.modeGestion,
      statut: contrat.statut,
      codeAgence: contrat.codeAgence,
      matriculeConseiller: contrat.matriculeConseiller,
      regionCommerciale: contrat.region,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Opportunities',
    'OpportunityCreateInput',
    opportunitesSalariees.map((opportunite) => ({
      id: stableId(opportunite.key),
      name: opportunite.nom,
      amount: euros(opportunite.montant),
      closeDate: opportunite.dateCloture,
      typePipeline: 'RESEAU_SALARIE',
      etapeSouscription: opportunite.etape,
      clientFinalId: stableId(opportunite.clientKey),
      conseillerSalarieId: stableId(
        `collaborateur-${opportunite.matriculeConseiller}`,
      ),
      agenceId: stableId(opportunite.agenceKey),
      codeAgence: opportunite.codeAgence,
      matriculeConseiller: opportunite.matriculeConseiller,
      regionCommerciale: opportunite.region,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'EncoursMensuels',
    'EncoursMensuelCreateInput',
    encoursSalaries.map((ligne) => ({
      id: stableId(ligne.key),
      libelle: `${ligne.codeAgence} ${ligne.mois.premierJour}`,
      mois: ligne.mois.premierJour,
      canalDistribution: 'SALARIE',
      agenceId: stableId(ligne.agenceKey),
      produitId: stableId(`produit-${ligne.produitCode}`),
      collecteBrute: euros(ligne.collecteBrute),
      rachats: euros(ligne.rachats),
      collecteNette: euros(ligne.collecteNette),
      encoursFinMois: euros(ligne.encoursFinMois),
      regionCommerciale: ligne.region,
      codeAgence: ligne.codeAgence,
    })),
  );



  await createRecords(
    coreUrl,
    apiKey,
    'Objectifs',
    'ObjectifCreateInput',
    objectifs.map((objectif) => {
      const taux =
        objectif.cible > 0
          ? Number(((objectif.realise / objectif.cible) * 100).toFixed(1))
          : 0;

      return {
        id: stableId(objectif.key),
        libelle: objectif.libelle,
        niveau: objectif.niveau,
        indicateur: 'COLLECTE_NETTE',
        periodicite: 'TRIMESTRIEL',
        canalDistribution: 'SALARIE',
        moisDebut: objectif.trimestre.debut,
        moisFin: objectif.trimestre.fin,
        cibleMontant: euros(objectif.cible),
        realiseMontant: euros(objectif.realise),
        tauxAtteinte: taux,
        ecart: euros(objectif.realise - objectif.cible),
        statutAtteinte:
          taux < 80
            ? 'EN_RETARD'
            : taux < 100
              ? 'EN_LIGNE'
              : taux < 110
                ? 'ATTEINT'
                : 'DEPASSE',
        poidsVariable: objectif.poids,
        collaborateurId: objectif.collaborateurKey
          ? stableId(objectif.collaborateurKey)
          : null,
        agenceId: objectif.agenceKey ? stableId(objectif.agenceKey) : null,
        codeAgence: objectif.codeAgence,
        matriculeConseiller: objectif.matriculeConseiller,
        regionCommerciale: objectif.region,
      };
    }),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'RemunerationsVariables',
    'RemunerationVariableCreateInput',
    remunerations.map((remuneration) => ({
      id: stableId(remuneration.key),
      libelle: remuneration.libelle,
      periodicite: 'TRIMESTRIEL',
      moisDebut: remuneration.trimestre.debut,
      moisFin: remuneration.trimestre.fin,
      tauxAtteintePondere: remuneration.taux,
      baseCalcul: euros(remuneration.base),
      montantVariable: euros(remuneration.montant),
      statut: remuneration.statut,
      collaborateurId: stableId(remuneration.collaborateurKey),
      agenceId: stableId(remuneration.agenceKey),
      codeAgence: remuneration.codeAgence,
      matriculeConseiller: remuneration.matriculeConseiller,
      regionCommerciale: remuneration.region,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Demandes',
    'DemandeCreateInput',
    demandes.map((demande) => ({
      id: stableId(demande.key),
      reference: demande.reference,
      typeDemande: demande.typeDemande,
      statut: demande.statut,
      sourceDemande: demande.sourceDemande,
      dateSoumission: decalerHeures(demande.joursDepuisSoumission * 24),
      dateDecision:
        demande.joursDepuisDecision === null
          ? null
          : decalerHeures(demande.joursDepuisDecision * 24),
      raisonSociale: demande.raisonSociale,
      numeroOrias: demande.numeroOrias,
      emailContact: { primaryEmail: demande.emailContact },
      telephoneContact: {
        primaryPhoneNumber: demande.telephoneContact,
        primaryPhoneCallingCode: '+33',
        primaryPhoneCountryCode: 'FR',
      },
      regionCommerciale: demande.region,
      gammesDemandees: demande.gammes,
      messageAuCabinet: demande.messageAuCabinet,
      noteInstruction: demande.noteInstruction,
      motifRefus: demande.motifRefus,
      donneesBrutes: {
        raisonSociale: demande.raisonSociale,
        numeroOrias: demande.numeroOrias,
        gammes: demande.gammes,
        source: demande.sourceDemande,
      },
      cabinetId: demande.cabinetKey ? stableId(demande.cabinetKey) : null,
      partenaireUserId: demande.cabinetKey
        ? partenaireUserPourCabinet(demande.cabinetKey)
        : null,
      // Une demande reçue n'est pas encore affectée: c'est ce cas qui rend visible le
      // groupe OR du rôle Inspecteur, qui doit voir les demandes de sa région en plus
      // des siennes.
      inspecteurId:
        demande.statut === 'RECUE' ? null : inspecteurPourRegion(demande.region),
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Sollicitations',
    'SollicitationCreateInput',
    sollicitations.map((sollicitation) => ({
      id: stableId(sollicitation.key),
      reference: sollicitation.reference,
      typeSollicitation: sollicitation.typeSollicitation,
      objet: sollicitation.objet,
      message: sollicitation.message,
      statut: sollicitation.statut,
      priorite: sollicitation.priorite,
      dateOuverture: decalerHeures(sollicitation.heuresDepuisOuverture),
      dateEcheance: decalerHeures(sollicitation.heuresAvantEcheance),
      dateResolution:
        sollicitation.heuresDepuisResolution === null
          ? null
          : decalerHeures(sollicitation.heuresDepuisResolution),
      horsSla: sollicitation.horsSla,
      reponse: sollicitation.reponse,
      regionCommerciale: sollicitation.region,
      cabinetId: stableId(sollicitation.cabinetKey),
      partenaireUserId: partenaireUserPourCabinet(sollicitation.cabinetKey),
      inspecteurId: inspecteurPourRegion(sollicitation.region),
      campagneId: sollicitation.campagneKey
        ? stableId(sollicitation.campagneKey)
        : null,
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Retrocessions',
    'RetrocessionCreateInput',
    retrocessions.map((retrocession) => ({
      id: stableId(retrocession.key),
      libelle: retrocession.libelle,
      mois: retrocession.mois.premierJour,
      assiette: euros(retrocession.assiette),
      tauxApplique: retrocession.taux,
      montantBrut: euros(retrocession.montantBrut),
      montantNet: euros(retrocession.montantNet),
      statutPaiement: retrocession.statut,
      datePaiement:
        retrocession.joursDepuisPaiement === null
          ? null
          : decalerJours(retrocession.joursDepuisPaiement),
      referenceReglement: retrocession.referenceReglement,
      regionCommerciale: regionParCabinetKey.get(retrocession.cabinetKey) ?? null,
      cabinetId: stableId(retrocession.cabinetKey),
      produitId: stableId(`produit-${retrocession.produitCode}`),
      partenaireUserId: partenaireUserPourCabinet(retrocession.cabinetKey),
      inspecteurId: inspecteurPourCabinet(
        cabinetIndexParKey.get(retrocession.cabinetKey) ?? 0,
      ),
    })),
  );

  // Chaque inspecteur porte ses régions. Sans ce périmètre, le prédicat régional du
  // groupe OR du rôle Inspecteur est silencieusement retiré par le serveur et
  // l'affectation automatique d'une demande n'a plus personne à désigner.
  const regionsParInspecteur = new Map<string, string[]>();

  REGIONS.forEach((region, index) => {
    const inspecteur = inspecteurs[index % inspecteurs.length];
    const regions = regionsParInspecteur.get(inspecteur.id) ?? [];

    regionsParInspecteur.set(inspecteur.id, [...regions, region.value]);
  });

  for (const [membreId, regions] of regionsParInspecteur) {
    await coreFetch(
      coreUrl,
      apiKey,
      `mutation Perimetre($id: UUID!, $data: WorkspaceMemberUpdateInput!) {
        updateWorkspaceMember(id: $id, data: $data) { id }
      }`,
      { id: membreId, data: { perimetreRegions: regions } },
    );
  }

  console.log(
    `[seed] ${regionsParInspecteur.size} inspecteur(s) régionaux, périmètres: ${[
      ...regionsParInspecteur.values(),
    ]
      .map((regions) => regions.join('+'))
      .join(', ')}`,
  );

  // Les trois personas du réseau salarié. Sans leurs codes de périmètre, le serveur
  // retire les prédicats correspondants et chacun voit tout le workspace: la
  // démonstration du cloisonnement tombe sans que rien ne le signale.
  if (personasSalaries.length === 3) {
    const conseillerDemo = conseillersSalaries(collaborateurs)[0];
    const responsableDemo = collaborateurs.find(
      (collaborateur) =>
        collaborateur.fonction === 'RESPONSABLE_AGENCE' &&
        collaborateur.codeAgence === conseillerDemo.codeAgence,
    );
    const directeurDemo = collaborateurs.find(
      (collaborateur) =>
        collaborateur.fonction === 'DIRECTEUR_REGIONAL' &&
        collaborateur.region === conseillerDemo.region,
    );

    const affectations = [
      {
        membre: personasSalaries[0],
        collaborateur: directeurDemo,
        perimetre: {
          matriculeCollaborateur: directeurDemo?.matricule ?? null,
          codeAgence: null,
          perimetreRegions: [conseillerDemo.region],
        },
      },
      {
        membre: personasSalaries[1],
        collaborateur: responsableDemo,
        perimetre: {
          matriculeCollaborateur: responsableDemo?.matricule ?? null,
          codeAgence: conseillerDemo.codeAgence,
          perimetreRegions: [conseillerDemo.region],
        },
      },
      {
        membre: personasSalaries[2],
        collaborateur: conseillerDemo,
        perimetre: {
          matriculeCollaborateur: conseillerDemo.matricule,
          codeAgence: conseillerDemo.codeAgence,
          perimetreRegions: [conseillerDemo.region],
        },
      },
    ];

    for (const affectation of affectations) {
      if (!affectation.collaborateur) {
        continue;
      }

      await coreFetch(
        coreUrl,
        apiKey,
        `mutation Perimetre($id: UUID!, $data: WorkspaceMemberUpdateInput!) {
          updateWorkspaceMember(id: $id, data: $data) { id }
        }`,
        { id: affectation.membre.id, data: affectation.perimetre },
      );

      // Le collaborateur pointe vers le membre: la fiche reste la source de vérité de
      // l'organigramme, le membre n'en est que la projection pour le cloisonnement.
      await createRecords(
        coreUrl,
        apiKey,
        'Collaborateurs',
        'CollaborateurCreateInput',
        [
          {
            id: stableId(affectation.collaborateur.key),
            utilisateurId: affectation.membre.id,
          },
        ],
      );

      console.log(
        `[seed] ${affectation.membre.name.firstName} ${affectation.membre.name.lastName} ` +
          `-> ${affectation.collaborateur.fonction} ${affectation.collaborateur.matricule} ` +
          `(agence ${affectation.perimetre.codeAgence ?? 'toutes'}, ` +
          `région ${affectation.perimetre.perimetreRegions.join(', ')})`,
      );
    }
  } else {
    console.warn(
      '[seed] moins de 5 membres dans le workspace: les personas du réseau salarié ne ' +
        'sont pas affectés, la démonstration du cloisonnement salarié sera vide.',
    );
  }

  const pageLayouts = await metadataFetch<{
    getPageLayouts: { id: string; universalIdentifier: string }[];
  }>(
    `${baseUrl}/metadata`,
    apiKey,
    '{ getPageLayouts { id universalIdentifier } }',
  );

  // Une mise en page de type DASHBOARD n'est atteignable que par un enregistrement
  // Dashboard qui pointe dessus: sans lui, le tableau de bord existe mais reste invisible.
  const tableauxDeBord = [
    {
      cle: 'dashboard-pilotage',
      titre: 'Pilotage de la distribution',
      pageLayout: PAGE_LAYOUT_PILOTAGE,
    },
    {
      cle: 'dashboard-performance',
      titre: 'Performance du réseau salarié',
      pageLayout: PAGE_LAYOUT_PERFORMANCE,
    },
    {
      cle: 'dashboard-cgp',
      titre: 'Pilotage du self-service CGP',
      pageLayout: PAGE_LAYOUT_PILOTAGE_CGP,
    },
  ];

  for (const tableau of tableauxDeBord) {
    const pageLayout = pageLayouts.getPageLayouts.find(
      (candidat) => candidat.universalIdentifier === tableau.pageLayout,
    );

    if (!pageLayout) {
      console.warn(
        `[seed] mise en page "${tableau.titre}" introuvable, tableau de bord non créé`,
      );
      continue;
    }

    await createRecords(coreUrl, apiKey, 'Dashboards', 'DashboardCreateInput', [
      {
        id: stableId(tableau.cle),
        title: tableau.titre,
        pageLayoutId: pageLayout.id,
      },
    ]);
  }

  console.log('[seed] terminé');
  console.log(
    `[seed] cabinet du portail partenaire: ${cabinets[cabinetPartenaireIndex].nom} ` +
      `(utilisateur ${membrePartenaire.name.firstName} ${membrePartenaire.name.lastName})`,
  );
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
