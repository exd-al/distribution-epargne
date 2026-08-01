import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { fetchAllRecords } from './utils/fetch-all-records';
import { nombreDepuisVariable } from './utils/variables-application';

const PREAVIS_JOURS_DEFAUT = 60;

type HabilitationRecord = {
  id: string;
  libelle?: string | null;
  dateExpiration?: string | null;
  statut?: string | null;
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
    selection: { id: true, libelle: true, dateExpiration: true, statut: true },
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

  return { examinees: habilitations.length, misesAJour: aCorriger.length };
};

export default defineLogicFunction({
  universalIdentifier: 'ca1acf06-0002-4000-8000-000000000000',
  name: 'alerte-conformite',
  description:
    "Recalcule chaque nuit le statut des habilitations à partir de leur date d'expiration (préavis de 60 jours).",
  timeoutSeconds: 120,
  handler,
  cronTriggerSettings: { pattern: '0 5 * * *' },
});
