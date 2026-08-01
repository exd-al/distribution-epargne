import { type CoreApiClient } from 'twenty-client-sdk/core';

// L'API plafonne une page à 200 enregistrements. Sans pagination, un `first: 5000`
// est silencieusement tronqué et les traitements de masse travaillent sur un
// échantillon arbitraire.
const TAILLE_PAGE = 200;

type Connexion<T> = {
  edges?: { node: T }[];
  pageInfo?: { hasNextPage?: boolean | null; endCursor?: string | null };
};

export const fetchAllRecords = async <T>({
  client,
  collection,
  selection,
  filter,
}: {
  client: CoreApiClient;
  collection: string;
  selection: Record<string, unknown>;
  filter?: Record<string, unknown>;
}): Promise<T[]> => {
  const records: T[] = [];
  let after: string | undefined;

  for (;;) {
    const response = (await client.query({
      [collection]: {
        __args: {
          first: TAILLE_PAGE,
          ...(filter ? { filter } : {}),
          ...(after ? { after } : {}),
        },
        edges: { node: selection },
        pageInfo: { hasNextPage: true, endCursor: true },
      },
    } as never)) as Record<string, Connexion<T>>;

    const connexion = response[collection];

    for (const edge of connexion?.edges ?? []) {
      records.push(edge.node);
    }

    if (!connexion?.pageInfo?.hasNextPage || !connexion.pageInfo.endCursor) {
      return records;
    }

    after = connexion.pageInfo.endCursor;
  }
};
