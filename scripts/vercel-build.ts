/**
 * Vercel build: `npm run vercel-build` (set in vercel.json).
 *
 * 1. Production deployments and builds of main/staging: apply Prisma migrations, then seed
 *    missing courses/lessons (the seed only inserts; it never overwrites or deletes).
 * 2. Preview builds of any other branch: skip both — they must never change the database.
 * 3. Build the Next.js app.
 *
 * Connection strings come from DATABASE_URL or the Supabase integration's variables
 * (lib/database-url.ts). They are passed to child processes only, never printed.
 */
import { execSync } from "node:child_process";
import { migrationDatabaseUrl, shouldMigrateOnBuild } from "../lib/database-url";

function run(cmd: string, extraEnv: Record<string, string> = {}) {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env: { ...process.env, ...extraEnv } });
}

const { migrate, reason } = shouldMigrateOnBuild();

if (migrate) {
  const url = migrationDatabaseUrl();
  if (!url) {
    console.error(
      `✖ This is a ${reason}, so migrations must run, but no database is configured.\n` +
        "  Connect Supabase to this Vercel project (Storage → Supabase) or set DATABASE_URL.",
    );
    process.exit(1);
  }
  console.log(`Database: running migrations and seed (${reason}).`);
  run("npx prisma migrate deploy", { DATABASE_URL: url });
  run("npx prisma db seed", { DATABASE_URL: url });
} else {
  console.log(`Database: skipping migrations and seed (${reason}).`);
}

run("npx next build");
