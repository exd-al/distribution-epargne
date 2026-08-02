import { type CSSProperties, type SyntheticEvent, useEffect, useState } from 'react';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { useUserId } from 'twenty-sdk/front-component';

// Les jetons de thème sont inlinés en variables CSS: le paquet UI est simulé pendant
// l'extraction du manifeste, donc l'importer au niveau module donnerait `undefined`.
const theme = {
  spacing1: 'var(--t-spacing-1)',
  spacing2: 'var(--t-spacing-2)',
  spacing3: 'var(--t-spacing-3)',
  spacing4: 'var(--t-spacing-4)',
  spacing8: 'var(--t-spacing-8)',
  bgPrimary: 'var(--t-background-primary)',
  bgSecondary: 'var(--t-background-secondary)',
  borderMedium: 'var(--t-border-color-medium)',
  borderLight: 'var(--t-border-color-light)',
  radiusSm: 'var(--t-border-radius-sm)',
  radiusMd: 'var(--t-border-radius-md)',
  fontPrimary: 'var(--t-font-color-primary)',
  fontSecondary: 'var(--t-font-color-secondary)',
  fontTertiary: 'var(--t-font-color-tertiary)',
  fontInverted: 'var(--t-font-color-inverted)',
  fontFamily: 'var(--t-font-family)',
  sizeXs: 'var(--t-font-size-xs)',
  sizeSm: 'var(--t-font-size-sm)',
  sizeMd: 'var(--t-font-size-md)',
  sizeLg: 'var(--t-font-size-lg)',
  weightMedium: 'var(--t-font-weight-medium)',
  weightSemiBold: 'var(--t-font-weight-semi-bold)',
  blue: 'var(--t-color-blue)',
  red: 'var(--t-color-red)',
  accent: 'var(--t-accent-accent4060)',
};

export const styles: Record<string, CSSProperties> = {
  container: {
    fontFamily: theme.fontFamily,
    fontSize: theme.sizeSm,
    color: theme.fontPrimary,
    background: theme.bgPrimary,
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    boxSizing: 'border-box',
  },
  header: {
    padding: theme.spacing4,
    borderBottom: `1px solid ${theme.borderLight}`,
  },
  title: { fontSize: theme.sizeMd, fontWeight: theme.weightSemiBold, margin: 0 },
  subtitle: {
    fontSize: theme.sizeSm,
    color: theme.fontTertiary,
    margin: `${theme.spacing2} 0 0`,
  },
  body: {
    flex: 1,
    padding: theme.spacing4,
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing2,
    overflowY: 'auto',
  },
  label: {
    fontSize: theme.sizeXs,
    fontWeight: theme.weightMedium,
    color: theme.fontSecondary,
  },
  champ: {
    background: theme.bgSecondary,
    border: `1px solid ${theme.borderMedium}`,
    borderRadius: theme.radiusSm,
    padding: `${theme.spacing2} ${theme.spacing3}`,
    color: theme.fontPrimary,
    fontSize: theme.sizeSm,
    fontFamily: theme.fontFamily,
    width: '100%',
    boxSizing: 'border-box',
  },
  zoneTexte: { minHeight: '96px', resize: 'vertical' },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: theme.spacing2,
    padding: theme.spacing3,
    borderTop: `1px solid ${theme.borderLight}`,
  },
  bouton: {
    height: theme.spacing8,
    padding: `0 ${theme.spacing3}`,
    borderRadius: theme.radiusSm,
    fontSize: theme.sizeSm,
    fontFamily: theme.fontFamily,
    fontWeight: theme.weightMedium,
    cursor: 'pointer',
    border: '1px solid transparent',
  },
  secondaire: {
    background: theme.bgSecondary,
    color: theme.fontSecondary,
    border: `1px solid ${theme.borderMedium}`,
  },
  principal: { background: theme.blue, color: theme.fontInverted },
  principalInactif: { background: theme.accent, cursor: 'not-allowed' },
  aide: { fontSize: theme.sizeXs, color: theme.fontTertiary },
  alerte: { fontSize: theme.sizeXs, color: theme.red },
  grille: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: theme.spacing3,
  },
  carte: {
    border: `1px solid ${theme.borderLight}`,
    borderRadius: theme.radiusMd,
    padding: theme.spacing3,
    background: theme.bgSecondary,
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing1,
  },
  carteTitre: {
    fontSize: theme.sizeXs,
    color: theme.fontTertiary,
    textTransform: 'uppercase',
  },
  carteValeur: { fontSize: theme.sizeLg, fontWeight: theme.weightSemiBold },
  barreActions: {
    display: 'flex',
    gap: theme.spacing2,
    flexWrap: 'wrap',
    padding: `0 ${theme.spacing4} ${theme.spacing4}`,
  },
};

// Le bac à sable des composants front n'émet pas toujours un événement DOM standard: la
// valeur peut arriver sur `detail`, sur la cible ou sur l'événement lui-même.
export const lireValeur = (
  evenement: SyntheticEvent<HTMLElement>,
): string | undefined => {
  const objet = evenement as {
    detail?: { value?: string };
    value?: string;
    target?: { value?: string };
  };

  return objet.detail?.value ?? objet.value ?? objet.target?.value;
};

export type RattachementCgp = {
  membreId: string | null;
  cabinetId: string | null;
  cabinetNom: string | null;
  regionCommerciale: string | null;
  chargement: boolean;
};

const RATTACHEMENT_VIDE: RattachementCgp = {
  membreId: null,
  cabinetId: null,
  cabinetNom: null,
  regionCommerciale: null,
  chargement: true,
};

// Le rattachement n'est jamais choisi dans un formulaire: il est lu depuis l'utilisateur
// connecté. Laisser un CGP désigner son cabinet reviendrait à lui laisser désigner son
// périmètre de lecture, puisque c'est ce couple que les prédicats comparent.
export const useRattachementCgp = (): RattachementCgp => {
  const userId = useUserId();
  const [rattachement, setRattachement] =
    useState<RattachementCgp>(RATTACHEMENT_VIDE);

  useEffect(() => {
    let annule = false;

    const charger = async () => {
      if (!userId) {
        setRattachement({ ...RATTACHEMENT_VIDE, chargement: false });

        return;
      }

      try {
        const client = new CoreApiClient();

        const reponseMembre = (await client.query({
          workspaceMembers: {
            __args: { filter: { userId: { eq: userId } }, first: 1 },
            edges: { node: { id: true } },
          },
        } as never)) as {
          workspaceMembers?: { edges?: { node: { id: string } }[] };
        };

        const membreId =
          reponseMembre.workspaceMembers?.edges?.[0]?.node?.id ?? null;

        if (!membreId) {
          if (!annule) {
            setRattachement({ ...RATTACHEMENT_VIDE, chargement: false });
          }

          return;
        }

        const reponseCabinet = (await client.query({
          companies: {
            __args: {
              filter: { partenaireUserId: { eq: membreId } },
              first: 1,
            },
            edges: {
              node: { id: true, name: true, regionCommerciale: true },
            },
          },
        } as never)) as {
          companies?: {
            edges?: {
              node: {
                id: string;
                name?: string | null;
                regionCommerciale?: string | null;
              };
            }[];
          };
        };

        const cabinet = reponseCabinet.companies?.edges?.[0]?.node ?? null;

        if (!annule) {
          setRattachement({
            membreId,
            cabinetId: cabinet?.id ?? null,
            cabinetNom: cabinet?.name ?? null,
            regionCommerciale: cabinet?.regionCommerciale ?? null,
            chargement: false,
          });
        }
      } catch {
        if (!annule) {
          setRattachement({ ...RATTACHEMENT_VIDE, chargement: false });
        }
      }
    };

    charger();

    return () => {
      annule = true;
    };
  }, [userId]);

  return rattachement;
};
