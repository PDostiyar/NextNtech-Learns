-- Close Supabase's Data API for this app's tables.
--
-- NextNTech.org never uses Supabase's Data API (PostgREST / supabase-js): the server talks to
-- Postgres only through Prisma with a private connection string. On Supabase, the `anon` and
-- `authenticated` roles get default grants on the public schema, so anyone holding the public
-- anon key could read or change these tables (quiz answers included) over the Data API.
-- This removes those grants, now and for tables created by future migrations.
--
-- Guarded: on databases without these roles (local Docker, CI, cPanel) it does nothing.
DO $$
DECLARE
  r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM %I', r);
      -- Future objects created by the migrating role (the one running this file).
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM %I', r);
    END IF;
  END LOOP;
END
$$;
