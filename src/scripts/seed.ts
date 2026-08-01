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
  buildCabinets,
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
  euros,
  stableId,
} from './demo-data';
import { PAGE_LAYOUT_PILOTAGE } from 'src/constants/view-ids';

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

  // Le dernier membre joue le rôle du partenaire CGP quand il y en a plusieurs,
  // les autres se partagent l'animation régionale.
  const membrePartenaire = membres[membres.length - 1];
  const inspecteurs = membres.length > 1 ? membres.slice(0, -1) : membres;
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

  const inspecteurPourCabinet = (index: number) =>
    inspecteurs[index % inspecteurs.length].id;

  const cabinetIndexParKey = new Map(
    cabinets.map((cabinet, index) => [cabinet.key, index]),
  );

  const partenaireUserPourCabinet = (cabinetKey: string) =>
    cabinetIndexParKey.get(cabinetKey) === cabinetPartenaireIndex
      ? membrePartenaire.id
      : null;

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
    })),
  );

  await createRecords(
    coreUrl,
    apiKey,
    'Habilitations',
    'HabilitationCreateInput',
    habilitations.map((habilitation) => ({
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
    })),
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
  const regionParCabinetKey = new Map(
    cabinets.map((cabinet) => [cabinet.key, cabinet.region]),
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
  const pageLayouts = await metadataFetch<{
    getPageLayouts: { id: string; universalIdentifier: string }[];
  }>(
    `${baseUrl}/metadata`,
    apiKey,
    '{ getPageLayouts { id universalIdentifier } }',
  );

  const pageLayoutPilotage = pageLayouts.getPageLayouts.find(
    (pageLayout) => pageLayout.universalIdentifier === PAGE_LAYOUT_PILOTAGE,
  );

  if (pageLayoutPilotage) {
    await createRecords(coreUrl, apiKey, 'Dashboards', 'DashboardCreateInput', [
      {
        id: stableId('dashboard-pilotage'),
        title: 'Pilotage de la distribution',
        pageLayoutId: pageLayoutPilotage.id,
      },
    ]);
  } else {
    console.warn(
      '[seed] mise en page de pilotage introuvable, tableau de bord non créé',
    );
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
