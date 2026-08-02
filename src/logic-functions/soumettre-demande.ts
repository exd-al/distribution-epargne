// Dépôt d'une demande depuis le site public de l'assureur.
//
// Deux limites structurent ce fichier et doivent survivre à sa relecture:
//
//   - **une route publique ne peut pas être authentifiée.** `isAuthRequired: true`
//     n'accepte qu'un JWT de session utilisateur, jamais une clé d'API: un formulaire
//     anonyme n'en a aucun. Le seul contrôle disponible est un secret partagé transmis en
//     en-tête et comparé ici, en tout premier. La valeur du manifeste n'est **pas**
//     injectée dans le runtime pour une variable `isSecret`: `process.env` reçoit une
//     chaîne vide tant que personne n'a posé la valeur sur l'instance, d'où le refus
//     systématique tant que `npm run secret` n'a pas tourné. Le défaut est fermé, c'est
//     voulu;
//   - **aucun chemin d'upload de fichier non authentifié n'existe dans Twenty.** Le
//     formulaire public collecte donc des métadonnées et, au mieux, un lien vers un espace
//     de dépôt tiers. Les pièces réelles arrivent plus tard, par l'espace CGP authentifié.
import { CoreApiClient } from 'twenty-client-sdk/core';
import { type RoutePayload, defineLogicFunction } from 'twenty-sdk/define';
import { z } from 'zod';

import { GAMMES_AUTORISEES, TYPES_DEMANDE } from 'src/constants/enums';
import { REGIONS } from 'src/constants/universal-identifiers';
import { FN_SOUMETTRE_DEMANDE } from 'src/constants/view-ids';

import {
  normaliserNumeroOrias,
  referenceDeterministe,
} from './utils/reference-publique';

const ENTETE_SECRET = 'x-secret-formulaire';
const INDICATIF_PAR_DEFAUT = { pays: 'FR', appel: '+33' };

const VALEURS_REGIONS = REGIONS.map((region) => region.value);

export const schemaDemandePublique = z.object({
  raisonSociale: z.string().trim().min(1).max(200),
  numeroOrias: z.string().trim().min(1).max(40),
  emailContact: z.email(),
  telephoneContact: z.string().trim().max(40).optional(),
  regionCommerciale: z.enum(VALEURS_REGIONS).optional(),
  typeDemande: z.enum(TYPES_DEMANDE).optional(),
  gammesDemandees: z.array(z.enum(GAMMES_AUTORISEES)).optional(),
  message: z.string().trim().max(4000).optional(),
  lienDocuments: z.url().optional(),
});

export type DemandePublique = z.infer<typeof schemaDemandePublique>;

export type ReponseDepot =
  | { ok: true; reference: string }
  | { ok: false; motif: 'non_autorise' | 'donnees_invalides' | 'indisponible' };

export const referenceDemande = (entree: DemandePublique): string =>
  referenceDeterministe({
    prefixe: 'DEM',
    parties: [
      normaliserNumeroOrias(entree.numeroOrias),
      entree.raisonSociale,
      entree.emailContact,
      entree.typeDemande ?? 'AGREMENT',
    ],
  });

export const construirePayloadDemande = ({
  entree,
  reference,
  cabinetId,
  dateSoumission,
}: {
  entree: DemandePublique;
  reference: string;
  cabinetId: string | null;
  dateSoumission: string;
}): Record<string, unknown> => ({
  reference,
  typeDemande: entree.typeDemande ?? 'AGREMENT',
  statut: 'RECUE',
  sourceDemande: 'FORMULAIRE_PUBLIC',
  dateSoumission,
  raisonSociale: entree.raisonSociale,
  numeroOrias: normaliserNumeroOrias(entree.numeroOrias),
  emailContact: { primaryEmail: entree.emailContact },
  ...(entree.telephoneContact
    ? {
        telephoneContact: {
          primaryPhoneNumber: entree.telephoneContact,
          primaryPhoneCountryCode: INDICATIF_PAR_DEFAUT.pays,
          primaryPhoneCallingCode: INDICATIF_PAR_DEFAUT.appel,
        },
      }
    : {}),
  ...(entree.regionCommerciale
    ? { regionCommerciale: entree.regionCommerciale }
    : {}),
  ...(entree.gammesDemandees?.length
    ? { gammesDemandees: entree.gammesDemandees }
    : {}),
  // La demande ne crée pas de cabinet: tant qu'un dépôt anonyme peut créer des `company`,
  // le référentiel se remplit de doublons non instruits. La fiche n'est créée qu'à la
  // validation, une fois qu'un inspecteur a regardé le dossier.
  cabinetId,
  donneesBrutes: { ...entree, reference },
});

const chercherCabinetParOrias = async (
  client: CoreApiClient,
  numeroOrias: string,
): Promise<string | null> => {
  const reponse = (await client.query({
    companies: {
      __args: { filter: { numeroOrias: { eq: numeroOrias } }, first: 1 },
      edges: { node: { id: true } },
    },
  } as never)) as { companies?: { edges?: { node: { id: string } }[] } };

  return reponse.companies?.edges?.[0]?.node?.id ?? null;
};

const demandeExistante = async (
  client: CoreApiClient,
  reference: string,
): Promise<boolean> => {
  const reponse = (await client.query({
    demandes: {
      __args: { filter: { reference: { eq: reference } }, first: 1 },
      edges: { node: { id: true } },
    },
  } as never)) as { demandes?: { edges?: { node: { id: string } }[] } };

  return (reponse.demandes?.edges?.length ?? 0) > 0;
};

export const handler = async (
  evenement: RoutePayload,
): Promise<ReponseDepot> => {
  const secretAttendu = process.env.SECRET_FORMULAIRE_PUBLIC;
  const secretFourni = evenement.headers?.[ENTETE_SECRET];

  if (
    typeof secretAttendu !== 'string' ||
    secretAttendu === '' ||
    secretFourni !== secretAttendu
  ) {
    return { ok: false, motif: 'non_autorise' };
  }

  const analyse = schemaDemandePublique.safeParse(evenement.body);

  if (!analyse.success) {
    return { ok: false, motif: 'donnees_invalides' };
  }

  const entree = analyse.data;
  const reference = referenceDemande(entree);

  try {
    const client = new CoreApiClient();

    // Interroger avant d'écrire: l'index unique sur la référence refuserait le doublon,
    // mais avec une erreur serveur qu'on ne peut pas renvoyer telle quelle à un anonyme.
    if (await demandeExistante(client, reference)) {
      return { ok: true, reference };
    }

    const numeroOrias = normaliserNumeroOrias(entree.numeroOrias);
    const cabinetId = numeroOrias
      ? await chercherCabinetParOrias(client, numeroOrias)
      : null;

    await client.mutation({
      createDemande: {
        __args: {
          data: construirePayloadDemande({
            entree,
            reference,
            cabinetId,
            dateSoumission: new Date().toISOString(),
          }),
        },
        id: true,
      },
    } as never);

    return { ok: true, reference };
  } catch {
    // Rien du détail serveur ne sort d'ici: l'appelant est anonyme.
    return { ok: false, motif: 'indisponible' };
  }
};

export default defineLogicFunction({
  universalIdentifier: FN_SOUMETTRE_DEMANDE,
  name: 'soumettre-demande',
  description:
    "Reçoit une demande d'entrée en relation depuis le formulaire public, sans créer de cabinet.",
  timeoutSeconds: 30,
  handler,
  httpRouteTriggerSettings: {
    path: '/demandes-publiques',
    httpMethod: 'POST',
    isAuthRequired: false,
    forwardedRequestHeaders: [ENTETE_SECRET],
  },
});
