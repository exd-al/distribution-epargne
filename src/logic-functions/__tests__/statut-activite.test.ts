import { describe, expect, it } from 'vitest';

import { ecartCabinet } from '../recalcul-statut-activite';

describe('écart à écrire sur le cabinet', () => {
  const euros = (valeur: number) => ({ amountMicros: valeur * 1_000_000 });

  it("n'écrit rien quand le cabinet est déjà à jour", () => {
    expect(
      ecartCabinet({
        cabinet: {
          id: 'x',
          statutActivite: 'ACTIF',
          collecteNetteYtd: euros(120_000),
          encoursTotal: euros(3_400_000),
        },
        statutActivite: 'ACTIF',
        collecteYtd: 120_000,
        encoursTotal: 3_400_000,
      }),
    ).toBeNull();
  });

  it("ne renvoie que les champs qui divergent", () => {
    expect(
      ecartCabinet({
        cabinet: {
          id: 'x',
          statutActivite: 'ACTIF',
          collecteNetteYtd: euros(120_000),
          encoursTotal: euros(3_400_000),
        },
        statutActivite: 'DORMANT',
        collecteYtd: 120_000,
        encoursTotal: 3_400_000,
      }),
    ).toEqual({ statutActivite: 'DORMANT' });
  });

  it('traite un montant absent comme zéro', () => {
    expect(
      ecartCabinet({
        cabinet: { id: 'x', statutActivite: 'ACTIF' },
        statutActivite: 'ACTIF',
        collecteYtd: 0,
        encoursTotal: 0,
      }),
    ).toBeNull();
  });
});
