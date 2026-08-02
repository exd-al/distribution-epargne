// Accumulateur du déroulé de la francisation et rendu du rapport final.
//
// Ce script mute des métadonnées qui appartiennent au serveur: il n'a aucune clé stable à
// se mettre sous la dent et se raccroche à des libellés anglais. Il ne doit donc jamais
// tomber, mais il doit dire précisément ce qu'il n'a pas su faire. Deux axes portent le
// signal d'une montée de version:
//   - inconnues côté serveur: le serveur expose une entrée que la table ne couvre pas,
//   - sans cible: la table décrit une entrée que le serveur n'expose plus.

export type NomEtape = 'langue' | 'objets' | 'champs' | 'vues' | 'commandes';

export type Echec = { libelle: string; message: string };

export type Rapport = {
  appliquee: (etape: NomEtape, detail: string) => void;
  dejaAJour: (etape: NomEtape) => void;
  inconnueServeur: (etape: NomEtape, detail: string) => void;
  sansCible: (etape: NomEtape, detail: string) => void;
  echec: (etape: NomEtape, libelle: string, erreur: unknown) => void;
  sauter: (etape: NomEtape, raison: string) => void;
  aDesAnomalies: () => boolean;
  aDesRegressions: () => boolean;
  rendre: () => void;
};

type EtatEtape = {
  appliquees: string[];
  dejaAJour: number;
  inconnuesServeur: string[];
  sansCible: string[];
  echecs: Echec[];
  raisonSaut: string | null;
};

const ORDRE_ETAPES: NomEtape[] = [
  'langue',
  'objets',
  'champs',
  'vues',
  'commandes',
];

const LIBELLES_ETAPES: Record<NomEtape, string> = {
  langue: 'langue des membres',
  objets: 'vocabulaire des objets',
  champs: 'vocabulaire des champs',
  vues: 'vues standard',
  commandes: 'actions du menu de commandes',
};

// Sur ces étapes, la table est volontairement partielle: le serveur traduit lui-même les
// libellés standard une fois la locale réglée, on ne redresse que le vocabulaire métier.
// Compter chaque entrée serveur non couverte y produirait des dizaines de fausses alertes
// permanentes, ce qui rendrait --strict inutilisable et noierait le vrai signal.
const ETAPES_SANS_AXE_INCONNUES: NomEtape[] = ['langue', 'objets', 'champs'];

const MAX_EXEMPLES = 8;

const etatVide = (): EtatEtape => ({
  appliquees: [],
  dejaAJour: 0,
  inconnuesServeur: [],
  sansCible: [],
  echecs: [],
  raisonSaut: null,
});

export const messageErreur = (erreur: unknown): string =>
  erreur instanceof Error ? erreur.message : String(erreur);

const listerExemples = (valeurs: string[]): string => {
  const exemples = valeurs.slice(0, MAX_EXEMPLES);
  const reste = valeurs.length - exemples.length;

  return (
    exemples.map((valeur) => `\n      - ${valeur}`).join('') +
    (reste > 0 ? `\n      - (et ${reste} autre(s))` : '')
  );
};

export const creerRapport = (dryRun: boolean): Rapport => {
  const etats = new Map<NomEtape, EtatEtape>(
    ORDRE_ETAPES.map((etape) => [etape, etatVide()]),
  );

  const etat = (etape: NomEtape): EtatEtape => {
    const existant = etats.get(etape);

    if (existant) {
      return existant;
    }

    const cree = etatVide();
    etats.set(etape, cree);

    return cree;
  };

  const rapport: Rapport = {
    appliquee: (etape, detail) => {
      etat(etape).appliquees.push(detail);
      console.log(`[fr]${dryRun ? ' (simulé)' : ''} ${detail}`);
    },
    dejaAJour: (etape) => {
      etat(etape).dejaAJour += 1;
    },
    inconnueServeur: (etape, detail) => {
      etat(etape).inconnuesServeur.push(detail);
    },
    sansCible: (etape, detail) => {
      etat(etape).sansCible.push(detail);
    },
    echec: (etape, libelle, erreur) => {
      etat(etape).echecs.push({ libelle, message: messageErreur(erreur) });
    },
    sauter: (etape, raison) => {
      etat(etape).raisonSaut = raison;
      console.warn(`[fr] étape "${LIBELLES_ETAPES[etape]}" sautée: ${raison}`);
    },
    aDesAnomalies: () =>
      ORDRE_ETAPES.some((etape) => {
        const courant = etat(etape);

        return (
          courant.echecs.length > 0 ||
          courant.inconnuesServeur.length > 0 ||
          courant.sansCible.length > 0 ||
          courant.raisonSaut !== null
        );
      }),
    // Ce qui doit faire échouer la CI, et rien d'autre. Les inconnues côté serveur en sont
    // volontairement exclues: 28 entrées de navigation arrivent de l'API déjà interpolées
    // avec le nom courant de l'objet et resteront hors de portée de ce script. Les compter
    // rendrait --strict rouge en permanence, donc ininterprétable. Les trois autres axes ne
    // peuvent apparaître que si le serveur a bougé sous nos pieds.
    aDesRegressions: () =>
      ORDRE_ETAPES.some((etape) => {
        const courant = etat(etape);

        return (
          courant.echecs.length > 0 ||
          courant.sansCible.length > 0 ||
          courant.raisonSaut !== null
        );
      }),
    rendre: () => {
      console.log(`\n=== rapport de francisation${dryRun ? ' (dry-run)' : ''} ===`);

      for (const etape of ORDRE_ETAPES) {
        const courant = etat(etape);

        console.log(`\n  ${LIBELLES_ETAPES[etape]}`);

        if (courant.raisonSaut !== null) {
          console.log(`    sautée: ${courant.raisonSaut}`);
        }

        console.log(
          `    appliquées: ${courant.appliquees.length}` +
            `, déjà à jour: ${courant.dejaAJour}` +
            `, inconnues côté serveur: ${
              ETAPES_SANS_AXE_INCONNUES.includes(etape)
                ? 'sans objet'
                : courant.inconnuesServeur.length
            }` +
            `, sans cible: ${courant.sansCible.length}` +
            `, échecs: ${courant.echecs.length}`,
        );

        if (courant.inconnuesServeur.length > 0) {
          console.log(
            `    inconnues côté serveur (nouveautés amont à traduire):${listerExemples(
              courant.inconnuesServeur,
            )}`,
          );
        }

        if (courant.sansCible.length > 0) {
          console.log(
            `    sans cible (renommées ou disparues côté serveur):${listerExemples(
              courant.sansCible,
            )}`,
          );
        }

        for (const echec of courant.echecs) {
          console.log(`    échec: ${echec.libelle}: ${echec.message}`);
        }
      }

      console.log('');
    },
  };

  return rapport;
};

// Enrobe une opération unitaire: un échec est accumulé sur l'étape, jamais propagé, pour
// qu'une entité renommée en amont ne fasse pas tomber le déploiement entier.
export const creerEssayer =
  (rapport: Rapport, etape: NomEtape) =>
  async <T>(libelle: string, action: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await action();
    } catch (erreur) {
      rapport.echec(etape, libelle, erreur);

      return undefined;
    }
  };
