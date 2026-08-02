import { useCallback, useEffect, useState } from 'react';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineFrontComponent } from 'twenty-sdk/define';

import { FC_ESPACE_CGP } from 'src/constants/view-ids';

import { DepotConformite } from './formulaires/depot-conformite';
import { FormulaireDemande } from './formulaires/nouvelle-demande';
import { FormulaireSollicitation } from './formulaires/nouvelle-sollicitation';
import { styles, useRattachementCgp } from './rattachement-cgp';

const STATUTS_DEMANDE_OUVERTE = ['RECUE', 'EN_INSTRUCTION', 'COMPLEMENT_REQUIS'];

type Synthese = {
  piecesAValider: number;
  piecesARenouveler: number;
  prochaineEcheance: string | null;
  derniereRetrocession: { mois: string | null; montant: string | null } | null;
  demandesEnCours: number;
  sollicitationsOuvertes: number;
};

type Vue = 'SYNTHESE' | 'DEMANDE' | 'SOLLICITATION' | 'DEPOT';

const SYNTHESE_VIDE: Synthese = {
  piecesAValider: 0,
  piecesARenouveler: 0,
  prochaineEcheance: null,
  derniereRetrocession: null,
  demandesEnCours: 0,
  sollicitationsOuvertes: 0,
};

const montantEnEuros = (
  montant: { amountMicros?: number | null } | null | undefined,
): string | null => {
  if (!montant || typeof montant.amountMicros !== 'number') {
    return null;
  }

  return `${Math.round(montant.amountMicros / 1_000_000).toLocaleString(
    'fr-FR',
  )} €`;
};

const statutConformite = (synthese: Synthese): string => {
  if (synthese.piecesAValider > 0) {
    return 'En cours de validation';
  }

  return synthese.piecesARenouveler > 0 ? 'À renouveler' : 'À jour';
};

export const EspaceCgp = () => {
  const rattachement = useRattachementCgp();
  const [synthese, setSynthese] = useState<Synthese>(SYNTHESE_VIDE);
  const [chargement, setChargement] = useState(true);
  const [vue, setVue] = useState<Vue>('SYNTHESE');

  const charger = useCallback(async () => {
    if (rattachement.chargement) {
      return;
    }

    if (!rattachement.cabinetId) {
      setChargement(false);

      return;
    }

    try {
      const client = new CoreApiClient();
      const cabinet = { cabinetId: { eq: rattachement.cabinetId } };

      const reponse = (await client.query({
        habilitations: {
          __args: { filter: cabinet, first: 200 },
          edges: {
            node: {
              id: true,
              statut: true,
              statutValidation: true,
              dateExpiration: true,
            },
          },
        },
        retrocessions: {
          __args: {
            filter: cabinet,
            first: 1,
            orderBy: [{ mois: 'DescNullsLast' }],
          },
          edges: { node: { mois: true, montantNet: { amountMicros: true } } },
        },
        demandes: {
          __args: {
            filter: { ...cabinet, statut: { in: STATUTS_DEMANDE_OUVERTE } },
            first: 200,
          },
          edges: { node: { id: true } },
        },
        sollicitations: {
          __args: {
            filter: {
              ...cabinet,
              statut: { in: ['OUVERTE', 'EN_COURS', 'EN_ATTENTE_CABINET'] },
            },
            first: 200,
          },
          edges: { node: { id: true } },
        },
      } as never)) as {
        habilitations?: {
          edges?: {
            node: {
              statut?: string | null;
              statutValidation?: string | null;
              dateExpiration?: string | null;
            };
          }[];
        };
        retrocessions?: {
          edges?: {
            node: {
              mois?: string | null;
              montantNet?: { amountMicros?: number | null } | null;
            };
          }[];
        };
        demandes?: { edges?: { node: { id: string } }[] };
        sollicitations?: { edges?: { node: { id: string } }[] };
      };

      const pieces =
        reponse.habilitations?.edges?.map((arete) => arete.node) ?? [];
      const echeances = pieces
        .map((piece) => piece.dateExpiration)
        .filter((date): date is string => typeof date === 'string')
        .sort();
      const derniere = reponse.retrocessions?.edges?.[0]?.node;

      setSynthese({
        piecesAValider: pieces.filter(
          (piece) => piece.statutValidation === 'A_VALIDER',
        ).length,
        piecesARenouveler: pieces.filter(
          (piece) =>
            piece.statut === 'A_RENOUVELER' || piece.statut === 'EXPIREE',
        ).length,
        prochaineEcheance: echeances[0] ?? null,
        derniereRetrocession: derniere
          ? {
              mois: derniere.mois ?? null,
              montant: montantEnEuros(derniere.montantNet),
            }
          : null,
        demandesEnCours: reponse.demandes?.edges?.length ?? 0,
        sollicitationsOuvertes: reponse.sollicitations?.edges?.length ?? 0,
      });
    } catch {
      setSynthese(SYNTHESE_VIDE);
    } finally {
      setChargement(false);
    }
  }, [rattachement.cabinetId, rattachement.chargement]);

  useEffect(() => {
    charger();
  }, [charger]);

  // Les trois formulaires sont montés ici plutôt qu'ouverts en panneau latéral: sur une
  // page autonome, il n'y a pas d'enregistrement sélectionné pour porter une commande.
  if (vue === 'DEMANDE') {
    return <FormulaireDemande />;
  }

  if (vue === 'SOLLICITATION') {
    return <FormulaireSollicitation />;
  }

  if (vue === 'DEPOT') {
    return <DepotConformite />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>
          {rattachement.cabinetNom ?? 'Mon espace'}
        </h2>
        <p style={styles.subtitle}>
          {rattachement.chargement || chargement
            ? 'Lecture de votre situation…'
            : 'Votre situation avec la compagnie, en un coup d’œil.'}
        </p>
      </div>

      <div style={styles.body}>
        {!rattachement.chargement && rattachement.cabinetId === null ? (
          <span style={styles.alerte}>
            Votre compte n'est rattaché à aucun cabinet: contactez votre
            inspecteur régional.
          </span>
        ) : (
          <div style={styles.grille}>
            <div style={styles.carte}>
              <span style={styles.carteTitre}>Conformité</span>
              <span style={styles.carteValeur}>
                {statutConformite(synthese)}
              </span>
              <span style={styles.aide}>
                {synthese.piecesAValider} pièce(s) en attente de validation
              </span>
            </div>
            <div style={styles.carte}>
              <span style={styles.carteTitre}>Prochaine échéance</span>
              <span style={styles.carteValeur}>
                {synthese.prochaineEcheance ?? '—'}
              </span>
              <span style={styles.aide}>
                {synthese.piecesARenouveler} pièce(s) à renouveler
              </span>
            </div>
            <div style={styles.carte}>
              <span style={styles.carteTitre}>Dernière rétrocession</span>
              <span style={styles.carteValeur}>
                {synthese.derniereRetrocession?.montant ?? '—'}
              </span>
              <span style={styles.aide}>
                {synthese.derniereRetrocession?.mois ?? 'Aucun règlement connu'}
              </span>
            </div>
            <div style={styles.carte}>
              <span style={styles.carteTitre}>Demandes en cours</span>
              <span style={styles.carteValeur}>{synthese.demandesEnCours}</span>
              <span style={styles.aide}>
                {synthese.sollicitationsOuvertes} sollicitation(s) ouverte(s)
              </span>
            </div>
          </div>
        )}
      </div>

      <div style={styles.barreActions}>
        <button
          type="button"
          style={{ ...styles.bouton, ...styles.principal }}
          onClick={() => setVue('DEMANDE')}
        >
          Nouvelle demande
        </button>
        <button
          type="button"
          style={{ ...styles.bouton, ...styles.secondaire }}
          onClick={() => setVue('SOLLICITATION')}
        >
          Nouvelle sollicitation
        </button>
        <button
          type="button"
          style={{ ...styles.bouton, ...styles.secondaire }}
          onClick={() => setVue('DEPOT')}
        >
          Déposer une pièce
        </button>
      </div>
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: FC_ESPACE_CGP,
  name: 'espace-cgp',
  description:
    'Synthèse du cabinet connecté: conformité, prochaine échéance, dernière rétrocession et demandes en cours.',
  component: EspaceCgp,
});
