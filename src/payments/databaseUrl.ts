// Where the database is, or null to keep payments in memory.
export function readDatabaseUrl(env: Record<string, string | undefined>): string | null {
  const url = env.DATABASE_URL?.trim();
  if (url) return url;

  // Vercel runs several copies of the site and stops them when it likes. Each one
  // has its own memory, so customers would lose their payments. It is better to
  // stop before the site goes online.
  if (env.VERCEL) throw new Error("Set DATABASE_URL on Vercel. See docs/deploying.md.");
  return null;
}
