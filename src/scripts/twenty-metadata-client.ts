// Petit client sur l'API metadata de Twenty, partagé par les scripts d'exploitation.
// Les objets standard comme company portent plus de 200 champs: toute recherche de
// champ doit paginer, sinon elle rate silencieusement les champs de l'application.

type MetadataResponse<T> = {
  data: T;
  errors?: { message: string }[];
};

type FieldNode = { id: string; name: string; type: string };

type FieldsPage = {
  edges: { node: FieldNode }[];
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
};

export const requireEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Variable d'environnement manquante: ${name}`);
  }

  return value;
};

export const metadataFetch = async <T>(
  metadataUrl: string,
  apiKey: string,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> => {
  const response = await fetch(metadataUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = (await response.json()) as MetadataResponse<T>;

  if (json.errors && json.errors.length > 0) {
    throw new Error(
      `Erreurs GraphQL: ${json.errors.map((error) => error.message).join('; ')}`,
    );
  }

  return json.data;
};

export const fetchObjectIdsByName = async (
  metadataUrl: string,
  apiKey: string,
): Promise<Map<string, string>> => {
  const data = await metadataFetch<{
    objects: { edges: { node: { id: string; nameSingular: string } }[] };
  }>(
    metadataUrl,
    apiKey,
    '{ objects(paging:{first:200}) { edges { node { id nameSingular } } } }',
  );

  return new Map(
    data.objects.edges.map((edge) => [edge.node.nameSingular, edge.node.id]),
  );
};

export const findFieldByName = async (
  metadataUrl: string,
  apiKey: string,
  objectId: string,
  objectName: string,
  fieldName: string,
): Promise<string> => {
  let after: string | null = null;

  for (;;) {
    const pagingArg: string = after
      ? `paging:{first:200, after:"${after}"}`
      : 'paging:{first:200}';

    const data = await metadataFetch<{ object: { fields: FieldsPage } }>(
      metadataUrl,
      apiKey,
      `{ object(id: "${objectId}") { fields(${pagingArg}) {
        edges { node { id name type } }
        pageInfo { hasNextPage endCursor }
      } } }`,
    );

    const match = data.object.fields.edges.find(
      (edge) => edge.node.name === fieldName,
    );

    if (match) {
      return match.node.id;
    }

    if (!data.object.fields.pageInfo.hasNextPage) {
      throw new Error(
        `Champ "${fieldName}" introuvable sur l'objet "${objectName}". L'application est-elle installée et synchronisée ?`,
      );
    }

    after = data.object.fields.pageInfo.endCursor;
  }
};
