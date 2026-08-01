-- Retire les 1000 comptes générés par le seed de développement de Twenty et les comptes
-- de messagerie qui affichent la bannière "Reconnecter" sur tous les écrans.
--
-- Passe par SQL parce que `deleteUserFromWorkspace` et `deleteConnectedAccount` exigent
-- une session utilisateur: une clé d'API se fait refuser. Réservé au conteneur de
-- développement, à lancer avant `npm run purge`:
--
--   docker exec -i twenty-app-dev sh -c \
--     'PGPASSWORD=twenty psql -U twenty -d default -h localhost' \
--     < src/scripts/purge-membres.sql
--
-- Sont conservés le compte de connexion tim@apple.dev et les sept premiers autres
-- membres par ordre d'adresse email, soit huit au total: six inspecteurs régionaux, un
-- partenaire CGP et le compte de connexion. `npm run purge` les renomme ensuite.

DO $$
DECLARE
  schema_workspace text;
  workspace_id uuid;
  conserves uuid[];
  supprimes integer;
BEGIN
  SELECT id, "databaseSchema" INTO workspace_id, schema_workspace
  FROM core.workspace
  ORDER BY "createdAt"
  LIMIT 1;

  EXECUTE format(
    $sql$
      SELECT array_agg(id) FROM (
        SELECT id FROM %I."workspaceMember" WHERE "userEmail" = 'tim@apple.dev'
        UNION ALL
        (SELECT id FROM %I."workspaceMember"
         WHERE "userEmail" <> 'tim@apple.dev'
         ORDER BY "userEmail" LIMIT 7)
      ) garde
    $sql$,
    schema_workspace, schema_workspace
  ) INTO conserves;

  IF array_length(conserves, 1) IS NULL OR array_length(conserves, 1) < 3 THEN
    RAISE EXCEPTION 'Moins de trois membres conservés, le seed ne pourrait plus répartir inspecteurs et partenaire';
  END IF;

  -- Les utilisateurs d'abord: la suppression cascade sur userWorkspace, appToken et
  -- keyValuePair. Le roleTarget n'a pas de contrainte, il est nettoyé juste après.
  EXECUTE format(
    'DELETE FROM core."user" u USING %I."workspaceMember" wm
      WHERE wm."userId" = u.id AND wm.id <> ALL($1)',
    schema_workspace
  ) USING conserves;

  DELETE FROM core."roleTarget" rt
  WHERE rt."userWorkspaceId" IS NOT NULL
    AND rt."userWorkspaceId" NOT IN (SELECT id FROM core."userWorkspace");

  EXECUTE format(
    'DELETE FROM %I."workspaceMember" WHERE id <> ALL($1)',
    schema_workspace
  ) USING conserves;

  GET DIAGNOSTICS supprimes = ROW_COUNT;
  RAISE NOTICE 'Membres supprimés: %', supprimes;

  -- Les comptes connectés du seed portent la bannière de reconnexion. Leur suppression
  -- cascade sur messageChannel et calendarChannel.
  DELETE FROM core."connectedAccount" WHERE "workspaceId" = workspace_id;
  GET DIAGNOSTICS supprimes = ROW_COUNT;
  RAISE NOTICE 'Comptes connectés supprimés: %', supprimes;

  -- Les événements d'agenda dont le canal a disparu ne sont plus listés par l'API, donc
  -- plus atteignables par `npm run purge`, mais leurs lignes restent en base.
  EXECUTE format(
    'DELETE FROM %I."calendarEvent" e
      WHERE NOT EXISTS (
        SELECT 1 FROM %I."calendarChannelEventAssociation" a
        WHERE a."calendarEventId" = e.id
      )',
    schema_workspace, schema_workspace
  );
  GET DIAGNOSTICS supprimes = ROW_COUNT;
  RAISE NOTICE 'Événements d''agenda orphelins supprimés: %', supprimes;

  -- Le nom du workspace s'affiche en haut de la navigation. `updateWorkspace` exige lui
  -- aussi une session utilisateur, d'où le passage par SQL.
  UPDATE core.workspace
  SET "displayName" = 'Distribution Épargne'
  WHERE id = workspace_id;
END
$$;
