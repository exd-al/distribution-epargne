// Le composant vit dans un module ordinaire, pas dans le fichier `.front-component.tsx`:
// le SDK construit chaque composant front comme une entrée isolée dont seul l'export par
// défaut survit, donc un composant importé depuis une autre entrée n'existe plus à la
// construction. L'espace CGP a besoin des trois formulaires, d'où cette séparation.
import { useState } from 'react';
import { CoreApiClient } from 'twenty-client-sdk/core';
import {
  closeSidePanel,
  enqueueSnackbar,
  getApplicationVariable,
  unmountFrontComponent,
} from 'twenty-sdk/front-component';

import { referenceDeterministe } from 'src/logic-functions/utils/reference-publique';

import { lireValeur, styles, useRattachementCgp } from '../rattachement-cgp';

const SLA_HEURES_DEFAUT = 48;

const TYPES = [
  { valeur: 'INFORMATION', libelle: 'Demande d’information' },
  { valeur: 'SUPPORT_TECHNIQUE', libelle: 'Support technique' },
  { valeur: 'DOCUMENTATION', libelle: 'Documentation commerciale' },
  { valeur: 'INSCRIPTION_EVENEMENT', libelle: 'Inscription à un événement' },
  { valeur: 'RECLAMATION', libelle: 'Réclamation' },
];

const PRIORITES = [
  { valeur: 'BASSE', libelle: 'Basse' },
  { valeur: 'NORMALE', libelle: 'Normale' },
  { valeur: 'HAUTE', libelle: 'Haute' },
];

const slaHeures = (): number => {
  const brut = getApplicationVariable('SLA_SOLLICITATION_HEURES');
  const valeur = Number(brut);

  return Number.isFinite(valeur) && valeur > 0 ? valeur : SLA_HEURES_DEFAUT;
};

export const FormulaireSollicitation = () => {
  const rattachement = useRattachementCgp();
  const [typeSollicitation, setTypeSollicitation] = useState(TYPES[0].valeur);
  const [priorite, setPriorite] = useState('NORMALE');
  const [objet, setObjet] = useState('');
  const [message, setMessage] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  const fermer = () => {
    unmountFrontComponent();
    closeSidePanel();
  };

  const envoyer = async () => {
    if (!rattachement.cabinetId || !rattachement.membreId) {
      return;
    }

    setEnvoiEnCours(true);

    try {
      const client = new CoreApiClient();
      const ouverture = new Date();

      await client.mutation({
        createSollicitation: {
          __args: {
            data: {
              reference: referenceDeterministe({
                prefixe: 'SOL',
                parties: [
                  rattachement.cabinetId,
                  typeSollicitation,
                  objet,
                  message,
                ],
              }),
              typeSollicitation,
              objet,
              message,
              statut: 'OUVERTE',
              priorite,
              dateOuverture: ouverture.toISOString(),
              dateEcheance: new Date(
                ouverture.getTime() + slaHeures() * 3_600_000,
              ).toISOString(),
              horsSla: false,
              regionCommerciale: rattachement.regionCommerciale,
              // Rattachement lu depuis la session: un CGP ne choisit pas son cabinet.
              cabinetId: rattachement.cabinetId,
              partenaireUserId: rattachement.membreId,
            },
          },
          id: true,
        },
      } as never);

      await enqueueSnackbar({
        message: 'Sollicitation envoyée. Suivez-la dans « Mes sollicitations ».',
        variant: 'success',
      });

      fermer();
    } catch {
      await enqueueSnackbar({
        message: "La sollicitation n'a pas pu être envoyée.",
        variant: 'error',
      });
    } finally {
      setEnvoiEnCours(false);
    }
  };

  const envoiPossible =
    !envoiEnCours &&
    !rattachement.chargement &&
    rattachement.cabinetId !== null &&
    objet.trim() !== '' &&
    message.trim() !== '';

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Nouvelle sollicitation</h2>
        <p style={styles.subtitle}>
          {rattachement.cabinetNom
            ? `Ouverte au nom de ${rattachement.cabinetNom}.`
            : 'Rattachement du cabinet en cours de lecture…'}
        </p>
      </div>

      <div style={styles.body}>
        <label htmlFor="type-sollicitation" style={styles.label}>
          Nature
        </label>
        <select
          id="type-sollicitation"
          style={styles.champ}
          value={typeSollicitation}
          onChange={(evenement) => {
            const valeur = lireValeur(evenement);

            if (typeof valeur === 'string') {
              setTypeSollicitation(valeur);
            }
          }}
        >
          {TYPES.map((type) => (
            <option key={type.valeur} value={type.valeur}>
              {type.libelle}
            </option>
          ))}
        </select>

        <label htmlFor="priorite-sollicitation" style={styles.label}>
          Priorité
        </label>
        <select
          id="priorite-sollicitation"
          style={styles.champ}
          value={priorite}
          onChange={(evenement) => {
            const valeur = lireValeur(evenement);

            if (typeof valeur === 'string') {
              setPriorite(valeur);
            }
          }}
        >
          {PRIORITES.map((niveau) => (
            <option key={niveau.valeur} value={niveau.valeur}>
              {niveau.libelle}
            </option>
          ))}
        </select>

        <label htmlFor="objet-sollicitation" style={styles.label}>
          Objet
        </label>
        <input
          id="objet-sollicitation"
          style={styles.champ}
          value={objet}
          onChange={(evenement) => {
            const valeur = lireValeur(evenement);

            if (typeof valeur === 'string') {
              setObjet(valeur);
            }
          }}
        />

        <label htmlFor="message-sollicitation" style={styles.label}>
          Message
        </label>
        <textarea
          id="message-sollicitation"
          style={{ ...styles.champ, ...styles.zoneTexte }}
          value={message}
          onChange={(evenement) => {
            const valeur = lireValeur(evenement);

            if (typeof valeur === 'string') {
              setMessage(valeur);
            }
          }}
        />

        {!rattachement.chargement && rattachement.cabinetId === null && (
          <span style={styles.alerte}>
            Votre compte n'est rattaché à aucun cabinet: contactez votre
            inspecteur régional.
          </span>
        )}
        <span style={styles.aide}>
          Réponse attendue sous {slaHeures()} heures.
        </span>
      </div>

      <div style={styles.footer}>
        <button
          type="button"
          style={{ ...styles.bouton, ...styles.secondaire }}
          onClick={fermer}
          disabled={envoiEnCours}
        >
          Annuler
        </button>
        <button
          type="button"
          style={{
            ...styles.bouton,
            ...styles.principal,
            ...(envoiPossible ? {} : styles.principalInactif),
          }}
          onClick={envoyer}
          disabled={!envoiPossible}
        >
          {envoiEnCours ? 'Envoi…' : 'Envoyer'}
        </button>
      </div>
    </div>
  );
};
