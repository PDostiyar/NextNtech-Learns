/**
 * Which Postgres connection string to use, for every host this app runs on.
 *
 * - cPanel, local and CI set DATABASE_URL directly. It always wins.
 * - Vercel's Supabase integration provides POSTGRES_PRISMA_URL (pooled, for the app at runtime)
 *   and POSTGRES_URL_NON_POOLING (for migrations). We read those names directly, so no secret
 *   has to be copied between variables by hand.
 *
 * Pure functions (no side effects) so they can be unit-tested and shared by the app,
 * the seed script and the Vercel build script.
 */

type Env = Record<string, string | undefined>;

/** Add a query parameter only when the URL does not already have it. */
function withParam(url: string, key: string, value: string) {
  if (new RegExp(`[?&]${key}=`).test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}${key}=${value}`;
}

/**
 * Supabase's transaction pooler (port 6543) cannot run Prisma's prepared statements:
 * `pgbouncer=true` turns them off. On serverless hosts, one connection per function
 * instance keeps the pooler from running out of slots.
 */
function tunePooled(url: string, env: Env) {
  let out = url;
  if (/:6543\//.test(out)) out = withParam(out, "pgbouncer", "true");
  if (env.VERCEL) out = withParam(out, "connection_limit", "1");
  return out;
}

/** Connection string for the running app (pooled where available). */
export function runtimeDatabaseUrl(env: Env = process.env): string | undefined {
  if (env.DATABASE_URL) return env.DATABASE_URL;
  const pooled = env.POSTGRES_PRISMA_URL || env.POSTGRES_URL;
  return pooled ? tunePooled(pooled, env) : undefined;
}

/** Connection string for migrations and seeding (a direct or session connection, never the transaction pooler). */
export function migrationDatabaseUrl(env: Env = process.env): string | undefined {
  return env.DATABASE_URL || env.POSTGRES_URL_NON_POOLING || undefined;
}

/**
 * Vercel builds that may change the database: production deployments and builds of the
 * long-lived branches (main = production, staging = staging). Preview builds of any other
 * branch never migrate or seed, because they share the Preview database.
 *
 * - Production must have a database: `required` makes the build fail loudly without one.
 * - A main/staging preview build migrates when its environment has a database, and otherwise
 *   skips with a warning (e.g. Supabase synced its variables to Production only).
 */
export const MIGRATING_BRANCHES = ["main", "staging"] as const;

export type BuildDbPlan = { migrate: boolean; required: boolean; reason: string };

export function shouldMigrateOnBuild(env: Env = process.env): BuildDbPlan {
  const branch = env.VERCEL_GIT_COMMIT_REF ?? "";
  if (env.VERCEL_ENV === "production") {
    return { migrate: true, required: true, reason: "production deployment" };
  }
  if ((MIGRATING_BRANCHES as readonly string[]).includes(branch)) {
    return migrationDatabaseUrl(env)
      ? { migrate: true, required: false, reason: `build of the ${branch} branch` }
      : {
          migrate: false,
          required: false,
          reason: `build of the ${branch} branch, but this Vercel environment has no database variables`,
        };
  }
  return {
    migrate: false,
    required: false,
    reason: branch ? `preview build of branch "${branch}"` : "not a Vercel production/main/staging build",
  };
}
