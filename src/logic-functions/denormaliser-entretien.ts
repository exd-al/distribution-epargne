import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction } from 'twenty-sdk/define';

import { FN_DENORMALISER_ENTRETIEN } from 'src/constants/view-ids';

import { type EvenementEnregistrement } from './utils/evenement-enregistrement';
import {
  type Perimetre,
  ecartADenormaliser,
  resoudrePerimetre,
} from './utils/resoudre-perimetre';

type EntretienRecord = {
  id: string;
  clientFinalId?: string | null;
  collaborateurId?: string | null;
  agenceId?: string | null;
  dateEntretien?: string | null;
  codeAgence?: string | null;
  matriculeConseiller?: string | null;
  regionCommerciale?: string | null;
};

// Même règle que pour les visites de cabinet: un compte rendu saisi en retard ne doit pas
// faire reculer la date de dernier entretien, qui alimente la détection des clients sans
// contact. Renvoie la date à écrire, ou null s'il n'y a rien à faire.
export const dateDernierEntretienAEcrire = (
  dateActuelle: string | null | undefined,
  dateEntretien: string | null | undefined,
): string | null => {
  const nouvelle = dateEntretien?.slice(0, 10);

  if (!nouvelle) {
    return null;
  }

  const actuelle = dateActuelle?.slice(0, 10);

  return actuelle && actuelle >= nouvelle ? null : nouvelle;
};

export const handler = async (
  payload: EvenementEnregistrement<EntretienRecord>,
): Promise<Record<string, unknown>> => {
  const entretien = payload.properties.after;

  if (!entretien?.id) {
    return {};
  }

  const api = new CoreApiClient();

  const cible = await resoudrePerimetre({
    client: api,
    collaborateurId: entretien.collaborateurId,
    agenceId: entretien.agenceId,
  });

  const ecart = ecartADenormaliser<Perimetre>({ actuel: entretien, cible });

  // Le déclencheur écoute `entretien.*`: sans cette comparaison, l'écriture du périmètre
  // rappellerait la fonction sur son propre événement de mise à jour.
  if (ecart) {
    await api.mutation({
      updateEntretien: {
        __args: { id: entretien.id, data: ecart },
        id: true,
      },
    } as never);
  }

  if (!entretien.clientFinalId) {
    return { entretienId: entretien.id, ...(ecart ?? { inchange: true }) };
  }

  const reponse = (await api.query({
    clientFinal: {
      __args: { filter: { id: { eq: entretien.clientFinalId } } },
      id: true,
      dateDernierEntretien: true,
    },
  } as never)) as { clientFinal?: { dateDernierEntretien?: string | null } | null };

  const dateDernierEntretien = dateDernierEntretienAEcrire(
    reponse.clientFinal?.dateDernierEntretien,
    entretien.dateEntretien,
  );

  if (dateDernierEntretien) {
    await api.mutation({
      updateClientFinal: {
        __args: {
          id: entretien.clientFinalId,
          data: { dateDernierEntretien },
        },
        id: true,
      },
    } as never);
  }

  return {
    entretienId: entretien.id,
    ...(ecart ?? { inchange: true }),
    ...(dateDernierEntretien ? { dateDernierEntretien } : {}),
  };
};

export default defineLogicFunction({
  universalIdentifier: FN_DENORMALISER_ENTRETIEN,
  name: 'denormaliser-entretien',
  description:
    "Recopie le périmètre sur l'entretien et remonte sa date sur le client quand elle est plus récente.",
  timeoutSeconds: 30,
  handler,
  databaseEventTriggerSettings: { eventName: 'entretien.*' },
});
