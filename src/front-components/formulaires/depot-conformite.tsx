// Le composant vit dans un module ordinaire, pas dans le fichier `.front-component.tsx`:
// le SDK construit chaque composant front comme une entrée isolée dont seul l'export par
// défaut survit, donc un composant importé depuis une autre entrée n'existe plus à la
// construction. L'espace CGP a besoin des trois formulaires, d'où cette séparation.
import { useCallback, useEffect, useState } from 'react';
import { CoreApiClient } from 'twenty-client-sdk/core';
import {
  closeSidePanel,
  enqueueSnackbar,
  unmountFrontComponent,
} from 'twenty-sdk/front-component';


import { lireValeur, styles, useRattachementCgp } from '../rattachement-cgp';

type Habilitation = {
  id: string;
  libelle?: string | null;
  dateExpiration?: string | null;
};

export const DepotConformite = () => {
  const rattachement = useRattachementCgp();
  const [habilitations, setHabilitations] = useState<Habilitation[]>([]);
  const [habilitationId, setHabilitationId] = useState('');
  const [lien, setLien] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [chargement, setChargement] = useState(true);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  const chargerHabilitations = useCallback(async () => {
    if (rattachement.chargement) {
      return;
    }

    if (!rattachement.cabinetId) {
      setChargement(false);

      return;
    }

    try {
      const client = new CoreApiClient();

      const reponse = (await client.query({
        habilitations: {
          __args: {
            filter: { cabinetId: { eq: rattachement.cabinetId } },
            first: 100,
          },
          edges: {
            node: { id: true, libelle: true, dateExpiration: true },
          },
        },
      } as never)) as {
        habilitations?: { edges?: { node: Habilitation }[] };
      };

      const liste =
        reponse.habilitations?.edges?.map((arete) => arete.node) ?? [];

      setHabilitations(liste);

      if (liste.length > 0) {
        setHabilitationId(liste[0].id);
      }
    } catch {
      await enqueueSnackbar({
        message: "Impossible de lire vos pièces de conformité.",
        variant: 'error',
      });
    } finally {
      setChargement(false);
    }
  }, [rattachement.cabinetId, rattachement.chargement]);

  useEffect(() => {
    chargerHabilitations();
  }, [chargerHabilitations]);

  const fermer = () => {
    unmountFrontComponent();
    closeSidePanel();
  };

  const deposer = async () => {
    if (!habilitationId || !rattachement.membreId) {
      return;
    }

    setEnvoiEnCours(true);

    try {
      const client = new CoreApiClient();

      await client.mutation({
        updateHabilitation: {
          __args: {
            id: habilitationId,
            data: {
              justificatif: { primaryLinkUrl: lien },
              dateDepot: new Date().toISOString(),
              statutValidation: 'A_VALIDER',
              commentaireValidation: commentaire,
              deposeParId: rattachement.membreId,
            },
          },
          id: true,
        },
      } as never);

      await enqueueSnackbar({
        message: 'Pièce transmise au service conformité.',
        variant: 'success',
      });

      fermer();
    } catch {
      await enqueueSnackbar({
        message: "La pièce n'a pas pu être transmise.",
        variant: 'error',
      });
    } finally {
      setEnvoiEnCours(false);
    }
  };

  const depotPossible =
    !envoiEnCours && !chargement && habilitationId !== '' && lien.trim() !== '';

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Déposer une pièce de conformité</h2>
        <p style={styles.subtitle}>
          {rattachement.cabinetNom
            ? `Pour ${rattachement.cabinetNom}.`
            : 'Rattachement du cabinet en cours de lecture…'}
        </p>
      </div>

      <div style={styles.body}>
        <label htmlFor="habilitation" style={styles.label}>
          Pièce concernée
        </label>
        <select
          id="habilitation"
          style={styles.champ}
          value={habilitationId}
          disabled={chargement || habilitations.length === 0}
          onChange={(evenement) => {
            const valeur = lireValeur(evenement);

            if (typeof valeur === 'string') {
              setHabilitationId(valeur);
            }
          }}
        >
          {habilitations.length === 0 ? (
            <option value="">Aucune pièce enregistrée</option>
          ) : (
            habilitations.map((habilitation) => (
              <option key={habilitation.id} value={habilitation.id}>
                {habilitation.libelle ?? habilitation.id}
                {habilitation.dateExpiration
                  ? ` — expire le ${habilitation.dateExpiration}`
                  : ''}
              </option>
            ))
          )}
        </select>

        <label htmlFor="lien-piece" style={styles.label}>
          Lien vers le document
        </label>
        <input
          id="lien-piece"
          style={styles.champ}
          value={lien}
          placeholder="https://…"
          onChange={(evenement) => {
            const valeur = lireValeur(evenement);

            if (typeof valeur === 'string') {
              setLien(valeur);
            }
          }}
        />

        <label htmlFor="commentaire-piece" style={styles.label}>
          Commentaire
        </label>
        <textarea
          id="commentaire-piece"
          style={{ ...styles.champ, ...styles.zoneTexte }}
          value={commentaire}
          onChange={(evenement) => {
            const valeur = lireValeur(evenement);

            if (typeof valeur === 'string') {
              setCommentaire(valeur);
            }
          }}
        />

        {/* Le fichier lui-même se glisse sur la fiche: le téléversement passe par le champ
            FILES de l'enregistrement, il n'a pas d'équivalent programmatique ici. */}
        <span style={styles.aide}>
          Le fichier PDF peut ensuite être glissé sur la pièce depuis sa fiche.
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
            ...(depotPossible ? {} : styles.principalInactif),
          }}
          onClick={deposer}
          disabled={!depotPossible}
        >
          {envoiEnCours ? 'Dépôt…' : 'Déposer'}
        </button>
      </div>
    </div>
  );
};
