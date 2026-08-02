// Le composant vit dans un module ordinaire, pas dans le fichier `.front-component.tsx`:
// le SDK construit chaque composant front comme une entrée isolée dont seul l'export par
// défaut survit, donc un composant importé depuis une autre entrée n'existe plus à la
// construction. L'espace CGP a besoin des trois formulaires, d'où cette séparation.
import { useState } from 'react';
import { CoreApiClient } from 'twenty-client-sdk/core';
import {
  closeSidePanel,
  enqueueSnackbar,
  unmountFrontComponent,
} from 'twenty-sdk/front-component';

import { referenceDeterministe } from 'src/logic-functions/utils/reference-publique';

import { lireValeur, styles, useRattachementCgp } from '../rattachement-cgp';

const TYPES = [
  { valeur: 'HABILITATION_PRODUIT', libelle: 'Habilitation à un produit' },
  { valeur: 'CONVENTION', libelle: 'Nouvelle convention de distribution' },
  { valeur: 'MODIFICATION_COORDONNEES', libelle: 'Modification de coordonnées' },
  { valeur: 'RESILIATION', libelle: 'Résiliation' },
];

const GAMMES = [
  { valeur: 'ASSURANCE_VIE', libelle: 'Assurance vie' },
  { valeur: 'PER', libelle: 'PER' },
  { valeur: 'CAPITALISATION', libelle: 'Capitalisation' },
  { valeur: 'SCPI', libelle: 'SCPI' },
];

export const FormulaireDemande = () => {
  const rattachement = useRattachementCgp();
  const [typeDemande, setTypeDemande] = useState(TYPES[0].valeur);
  const [gammes, setGammes] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  const fermer = () => {
    unmountFrontComponent();
    closeSidePanel();
  };

  const basculerGamme = (valeur: string) => {
    setGammes((precedentes) =>
      precedentes.includes(valeur)
        ? precedentes.filter((gamme) => gamme !== valeur)
        : [...precedentes, valeur],
    );
  };

  const envoyer = async () => {
    if (!rattachement.cabinetId || !rattachement.membreId) {
      return;
    }

    setEnvoiEnCours(true);

    try {
      const client = new CoreApiClient();

      await client.mutation({
        createDemande: {
          __args: {
            data: {
              reference: referenceDeterministe({
                prefixe: 'DEM',
                parties: [
                  rattachement.cabinetId,
                  typeDemande,
                  message,
                  gammes.join(','),
                ],
              }),
              typeDemande,
              statut: 'RECUE',
              sourceDemande: 'ESPACE_CGP',
              dateSoumission: new Date().toISOString(),
              raisonSociale: rattachement.cabinetNom,
              regionCommerciale: rattachement.regionCommerciale,
              ...(gammes.length > 0 ? { gammesDemandees: gammes } : {}),
              // Cabinet et utilisateur partenaire viennent de la session, jamais du
              // formulaire: un CGP ne désigne pas son rattachement.
              cabinetId: rattachement.cabinetId,
              partenaireUserId: rattachement.membreId,
              donneesBrutes: { message },
            },
          },
          id: true,
        },
      } as never);

      await enqueueSnackbar({
        message: 'Demande transmise. Vous la suivez dans « Mes demandes ».',
        variant: 'success',
      });

      fermer();
    } catch {
      await enqueueSnackbar({
        message: "La demande n'a pas pu être transmise.",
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
    message.trim() !== '';

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Nouvelle demande</h2>
        <p style={styles.subtitle}>
          {rattachement.cabinetNom
            ? `Déposée au nom de ${rattachement.cabinetNom}.`
            : 'Rattachement du cabinet en cours de lecture…'}
        </p>
      </div>

      <div style={styles.body}>
        <label htmlFor="type-demande" style={styles.label}>
          Type de demande
        </label>
        <select
          id="type-demande"
          style={styles.champ}
          value={typeDemande}
          onChange={(evenement) => {
            const valeur = lireValeur(evenement);

            if (typeof valeur === 'string') {
              setTypeDemande(valeur);
            }
          }}
        >
          {TYPES.map((type) => (
            <option key={type.valeur} value={type.valeur}>
              {type.libelle}
            </option>
          ))}
        </select>

        <span style={styles.label}>Gammes concernées</span>
        {GAMMES.map((gamme) => (
          <label key={gamme.valeur} style={styles.aide}>
            <input
              type="checkbox"
              checked={gammes.includes(gamme.valeur)}
              onChange={() => basculerGamme(gamme.valeur)}
            />{' '}
            {gamme.libelle}
          </label>
        ))}

        <label htmlFor="message-demande" style={styles.label}>
          Votre demande
        </label>
        <textarea
          id="message-demande"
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
          Les pièces justificatives se déposent sur la demande une fois créée.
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
          {envoiEnCours ? 'Envoi…' : 'Transmettre'}
        </button>
      </div>
    </div>
  );
};
