import { describe, expect, it } from "vitest";
import { migrationDatabaseUrl, runtimeDatabaseUrl, shouldMigrateOnBuild } from "@/lib/database-url";

const pooled = "postgres://u:p@aws-0-x.pooler.supabase.com:6543/postgres?sslmode=require";
const session = "postgres://u:p@aws-0-x.pooler.supabase.com:5432/postgres?sslmode=require";

describe("runtimeDatabaseUrl", () => {
  it("uses DATABASE_URL when set (cPanel, local, CI)", () => {
    expect(runtimeDatabaseUrl({ DATABASE_URL: "postgresql://a", POSTGRES_PRISMA_URL: pooled })).toBe(
      "postgresql://a",
    );
  });
  it("falls back to the Vercel/Supabase integration's pooled URL, tuned for Prisma on serverless", () => {
    const url = runtimeDatabaseUrl({ POSTGRES_PRISMA_URL: pooled, VERCEL: "1" })!;
    expect(url).toContain("pgbouncer=true");
    expect(url).toContain("connection_limit=1");
    expect(url.startsWith(pooled)).toBe(true);
  });
  it("does not duplicate parameters the integration already set", () => {
    const url = runtimeDatabaseUrl({ POSTGRES_PRISMA_URL: `${pooled}&pgbouncer=true` })!;
    expect(url.match(/pgbouncer=/g)).toHaveLength(1);
  });
  it("is undefined when nothing is configured", () => {
    expect(runtimeDatabaseUrl({})).toBeUndefined();
  });
});

describe("migrationDatabaseUrl", () => {
  it("prefers DATABASE_URL, then the integration's non-pooling URL", () => {
    expect(migrationDatabaseUrl({ DATABASE_URL: "postgresql://a", POSTGRES_URL_NON_POOLING: session })).toBe(
      "postgresql://a",
    );
    expect(migrationDatabaseUrl({ POSTGRES_URL_NON_POOLING: session, POSTGRES_PRISMA_URL: pooled })).toBe(
      session,
    );
  });
  it("never uses the transaction pooler", () => {
    expect(migrationDatabaseUrl({ POSTGRES_PRISMA_URL: pooled, POSTGRES_URL: pooled })).toBeUndefined();
  });
});

const db = { POSTGRES_URL_NON_POOLING: session };

describe("shouldMigrateOnBuild", () => {
  it("requires a database for production deployments", () => {
    expect(shouldMigrateOnBuild({ VERCEL_ENV: "production" })).toMatchObject({
      migrate: true,
      required: true,
    });
  });
  it("skips (without failing) a staging build whose environment has no database", () => {
    expect(shouldMigrateOnBuild({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "staging" })).toMatchObject({
      migrate: false,
      required: false,
    });
  });
  it("migrates production deployments and main/staging builds", () => {
    expect(shouldMigrateOnBuild({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main" }).migrate).toBe(
      true,
    );
    expect(
      shouldMigrateOnBuild({ ...db, VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "staging" }).migrate,
    ).toBe(true);
  });
  it("never migrates preview builds of other branches", () => {
    expect(
      shouldMigrateOnBuild({ ...db, VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "feature/x" }).migrate,
    ).toBe(false);
    expect(
      shouldMigrateOnBuild({ ...db, VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "staging-old" }).migrate,
    ).toBe(false);
    expect(shouldMigrateOnBuild({}).migrate).toBe(false);
  });
});
