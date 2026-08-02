// Client sur l'API core (données) de Twenty.
// Les créations passent par les mutations `createXxx` en lot avec `upsert: true`:
// combiné à des identifiants dérivés d'une clé naturelle, cela rend le seed rejouable.

type CoreResponse<T> = {
  data: T;
  errors?: { message: string }[];
};

const attendre = (millisecondes: number) =>
  new Promise((resoudre) => setTimeout(resoudre, millisecondes));

// Une clé d'API est plafonnée à 100 requêtes par minute. Le jeu de démonstration dépasse
// ce seuil depuis qu'il couvre les deux réseaux: sans reprise, le seed s'arrête au milieu
// et laisse le workspace à moitié rempli, ce qui est pire qu'un seed lent.
const EST_LIMITE_DE_DEBIT = (message: string) => message.includes('Limit reached');

export const coreFetch = async <T>(
  coreUrl: string,
  apiKey: string,
  query: string,
  variables?: Record<string, unknown>,
  tentativesRestantes = 5,
): Promise<T> => {
  const response = await fetch(coreUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = (await response.json()) as CoreResponse<T>;

  if (json.errors && json.errors.length > 0) {
    const message = json.errors.map((error) => error.message).join('; ');

    if (EST_LIMITE_DE_DEBIT(message) && tentativesRestantes > 0) {
      // La fenêtre est glissante sur une minute: attendre moins ne sert à rien.
      process.stdout.write(' (limite de débit atteinte, reprise dans 60 s)');
      await attendre(60_000);

      return coreFetch<T>(
        coreUrl,
        apiKey,
        query,
        variables,
        tentativesRestantes - 1,
      );
    }

    throw new Error(`Erreurs GraphQL: ${message}`);
  }

  return json.data;
};

const chunk = <T>(items: T[], size: number): T[][] => {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
};

// `pluralPascal` correspond au nom de la mutation générée par Twenty:
// create${pascalCase(namePlural)}.
export const createRecords = async (
  coreUrl: string,
  apiKey: string,
  pluralPascal: string,
  inputTypeName: string,
  records: Record<string, unknown>[],
  batchSize = 40,
): Promise<number> => {
  let created = 0;

  for (const batch of chunk(records, batchSize)) {
    const mutation = `
      mutation Seed($data: [${inputTypeName}!]!) {
        create${pluralPascal}(data: $data, upsert: true) { id }
      }
    `;

    await coreFetch(coreUrl, apiKey, mutation, { data: batch });
    created += batch.length;
    process.stdout.write(`\r  ${pluralPascal}: ${created}/${records.length}`);
  }

  process.stdout.write('\n');

  return created;
};
