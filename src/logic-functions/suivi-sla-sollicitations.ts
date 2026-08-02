import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_SUIVI_SLA_SOLLICITATIONS } from 'src/constants/view-ids';

import { fetchAllRecords } from './utils/fetch-all-records';

const STATUTS_RESOLUS = ['RESOLUE', 'CLOTUREE'];

type SollicitationRecord = {
  id: string;
  statut?: string | null;
  dateEcheance?: string | null;
  dateResolution?: string | null;
  horsSla?: boolean | null;
};

// Le dépassement est une donnée dérivée: sans matérialisation, il ne remonterait dans aucun
// filtre, aucun tri et aucun agrégat. Le drapeau ne redescend jamais de lui-même, une
// sollicitation traitée en retard reste hors SLA une fois résolue.
export const doitMarquerHorsSla = (
  sollicitation: SollicitationRecord,
  maintenant: Date,
): boolean => {
  if (sollicitation.horsSla === true || !sollicitation.dateEcheance) {
    return false;
  }

  if (
    sollicitation.dateResolution ||
    STATUTS_RESOLUS.includes(sollicitation.statut ?? '')
  ) {
    return false;
  }

  const echeance = new Date(sollicitation.dateEcheance);

  return (
    Number.isFinite(echeance.getTime()) &&
    echeance.getTime() < maintenant.getTime()
  );
};

export const handler = async (): Promise<Record<string, unknown>> => {
  const client = new CoreApiClient();
  const maintenant = new Date();

  const sollicitations = await fetchAllRecords<SollicitationRecord>({
    client,
    collection: 'sollicitations',
    selection: {
      id: true,
      statut: true,
      dateEcheance: true,
      dateResolution: true,
      horsSla: true,
    },
  });

  const aMarquer = sollicitations.filter((sollicitation) =>
    doitMarquerHorsSla(sollicitation, maintenant),
  );

  for (const sollicitation of aMarquer) {
    await client.mutation({
      updateSollicitation: {
        __args: { id: sollicitation.id, data: { horsSla: true } },
        id: true,
      },
    } as never);
  }

  return { examinees: sollicitations.length, marquees: aMarquer.length };
};

export default defineLogicFunction({
  universalIdentifier: FN_SUIVI_SLA_SOLLICITATIONS,
  name: 'suivi-sla-sollicitations',
  description:
    "Marque hors SLA chaque matin les sollicitations non résolues dont l'échéance est dépassée.",
  timeoutSeconds: 120,
  handler,
  cronTriggerSettings: { pattern: '0 7 * * *' },
});
