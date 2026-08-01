// Rejoue un flux mensuel d'encours comme le ferait le SI de gestion.
// Sert de démonstration du raccordement: on poste une extraction, le tableau de bord
// bouge en direct sans que personne n'ait saisi quoi que ce soit dans le CRM.
//
//   npm run flux                    # mois en cours, tous les cabinets
//   npm run flux -- --mois 2026-06  # un mois précis
//
// L'API attend un tableau `lignes` de {numeroOrias, mois, codeProduit, collecteBrute,
// rachats, encoursFinMois}. Un fichier CSV réel se convertirait ici même.

import { config } from 'dotenv';
config({ path: process.env.ENV_FILE ?? '.env.local' });

import { PRODUITS, buildCabinets, createRandom } from './demo-data';
import { requireEnv } from './twenty-metadata-client';

const lireOption = (nom: string): string | undefined => {
  const index = process.argv.indexOf(`--${nom}`);

  return index === -1 ? undefined : process.argv[index + 1];
};

const main = async () => {
  const baseUrl = requireEnv('TWENTY_API_URL').replace(/\/$/, '');
  const apiKey = requireEnv('TWENTY_API_KEY');

  const maintenant = new Date();
  const mois =
    lireOption('mois') ??
    `${maintenant.getUTCFullYear()}-${(maintenant.getUTCMonth() + 1)
      .toString()
      .padStart(2, '0')}`;

  const random = createRandom(Number(mois.replace('-', '')));
  const cabinets = buildCabinets();

  const lignes = cabinets
    .filter((cabinet) => cabinet.statutActivite !== 'EN_AGREMENT')
    .map((cabinet, index) => {
      const produit = PRODUITS[index % PRODUITS.length];
      const collecteBrute = Math.round(
        (cabinet.statutActivite === 'DORMANT' ? 3_000 : 90_000) *
          (0.5 + random() * 1.6),
      );
      const rachats = Math.round(
        collecteBrute * (cabinet.statutActivite === 'DECOLLECTE' ? 1.8 : 0.35),
      );

      return {
        numeroOrias: cabinet.numeroOrias,
        mois: `${mois}-01`,
        codeProduit: produit.code,
        collecteBrute,
        rachats,
        encoursFinMois: cabinet.encoursTotal + collecteBrute - rachats,
      };
    });

  console.log(`[flux] envoi de ${lignes.length} lignes pour ${mois}`);

  // Les routes des logic functions sont exposées sous le préfixe /s.
  const response = await fetch(`${baseUrl}/s/flux-encours`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ lignes }),
  });

  const corps = await response.text();

  if (!response.ok) {
    throw new Error(`Flux refusé (${response.status}): ${corps}`);
  }

  console.log(`[flux] réponse: ${corps}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
