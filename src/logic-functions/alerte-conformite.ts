import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { fetchAllRecords } from './utils/fetch-all-records';
import { referenceDeterministe } from './utils/reference-publique';
import { nombreDepuisVariable } from './utils/variables-application';

const PREAVIS_JOURS_DEFAUT = 60;
const STATUTS_RELANCE_OUVERTE = ['OUVERTE', 'EN_COURS', 'EN_ATTENTE_CABINET'];

type HabilitationRecord = {
  id: string;
  libelle?: string | null;
  dateExpiration?: string | null;
  statut?: string | null;
  cabinetId?: string | null;
};

export const statutAttendu = (
  dateExpiration: string,
  aujourdhui: Date,
  preavisJours: number,
): string => {
  const expiration = new Date(`${dateExpiration}T00:00:00.000Z`);
  const joursRestants = Math.floor(
    (expiration.getTime() - aujourdhui.getTime()) / 86_400_000,
  );

  if (joursRestants < 0) {
    return 'EXPIREE';
  }

  return joursRestants <= preavisJours ? 'A_RENOUVELER' : 'VALIDE';
};

// L'objet de la relance sert de clé de dédoublonnage: la sollicitation n'a pas de relation
// vers l'habilitation, et une référence figée par habilitation interdirait toute nouvelle
// relance après clôture de la précédente, alors que l'échéance, elle, revient.
export const objetRelance = (libelle: string | null | undefined): string =>
  `Renouvellement à préparer - ${libelle ?? 'pièce de conformité'}`;

const relanceOuverteExiste = async (
  client: CoreApiClient,
  cabinetId: string,
  objet: string,
): Promise<boolean> => {
  const reponse = (await client.query({
    sollicitations: {
      __args: {
        filter: {
          cabinetId: { eq: cabinetId },
          objet: { eq: objet },
          statut: { in: STATUTS_RELANCE_OUVERTE },
        },
        first: 1,
      },
      edges: { node: { id: true } },
    },
  } as never)) as { sollicitations?: { edges?: { node: { id: string } }[] } };

  return (reponse.sollicitations?.edges?.length ?? 0) > 0;
};

const creerRelance = async (
  client: CoreApiClient,
  habilitation: HabilitationRecord,
  cabinetId: string,
): Promise<void> => {
  const objet = objetRelance(habilitation.libelle);

  if (await relanceOuverteExiste(client, cabinetId, objet)) {
    return;
  }

  await client.mutation({
    createSollicitation: {
      __args: {
        data: {
          reference: referenceDeterministe({
            prefixe: 'SOL',
            parties: [habilitation.id, habilitation.dateExpiration],
          }),
          typeSollicitation: 'DOCUMENTATION',
          objet,
          message:
            "Votre pièce de conformité arrive à échéance. Merci de déposer la version renouvelée depuis votre espace.",
          statut: 'OUVERTE',
          priorite: 'HAUTE',
          dateOuverture: new Date().toISOString(),
          dateEcheance: `${habilitation.dateExpiration}T00:00:00.000Z`,
          horsSla: false,
          cabinetId,
        },
      },
      id: true,
    },
  } as never);
};

// Balayage quotidien du registre de conformité. Le statut d'une habilitation est une
// donnée dérivée de sa date d'expiration: on le recalcule plutôt que de compter sur
// une saisie manuelle, qui est précisément ce qui manque aujourd'hui chez l'assureur.
export const handler = async (): Promise<Record<string, unknown>> => {
  const client = new CoreApiClient();
  const aujourdhui = new Date();
  const preavisJours = nombreDepuisVariable(
    'PREAVIS_CONFORMITE_JOURS',
    PREAVIS_JOURS_DEFAUT,
  );

  const habilitations = await fetchAllRecords<HabilitationRecord>({
    client,
    collection: 'habilitations',
    selection: {
      id: true,
      libelle: true,
      dateExpiration: true,
      statut: true,
      cabinetId: true,
    },
  });

  const aCorriger = habilitations.filter((habilitation) => {
    if (!habilitation.dateExpiration) {
      return false;
    }

    return (
      statutAttendu(habilitation.dateExpiration, aujourdhui, preavisJours) !==
      habilitation.statut
    );
  });

  for (const habilitation of aCorriger) {
    await client.mutation({
      updateHabilitation: {
        __args: {
          id: habilitation.id,
          data: {
            statut: statutAttendu(
              habilitation.dateExpiration as string,
              aujourdhui,
              preavisJours,
            ),
          },
        },
        id: true,
      },
    } as never);
  }

  // À J-60, prévenir le cabinet ne se fait pas par un courriel qui ne laisse aucune trace:
  // la relance est une sollicitation, donc une ligne suivie, à SLA, visible des deux côtés.
  const aRelancer = habilitations.filter(
    (habilitation) =>
      habilitation.dateExpiration &&
      habilitation.cabinetId &&
      statutAttendu(habilitation.dateExpiration, aujourdhui, preavisJours) ===
        'A_RENOUVELER',
  );

  for (const habilitation of aRelancer) {
    await creerRelance(client, habilitation, habilitation.cabinetId as string);
  }

  return {
    examinees: habilitations.length,
    misesAJour: aCorriger.length,
    relancesExaminees: aRelancer.length,
  };
};

export default defineLogicFunction({
  universalIdentifier: 'ca1acf06-0002-4000-8000-000000000000',
  name: 'alerte-conformite',
  description:
    "Recalcule chaque nuit le statut des habilitations à partir de leur date d'expiration (préavis de 60 jours) et ouvre une sollicitation de relance au cabinet.",
  timeoutSeconds: 120,
  handler,
  cronTriggerSettings: { pattern: '0 5 * * *' },
});
