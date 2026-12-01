import { neon } from '@neondatabase/serverless';

export function database() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) throw new Error('Database connection is not configured.');
  return neon(connectionString);
}

export async function ensureSchema(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id BIGSERIAL PRIMARY KEY,
      property_address TEXT NOT NULL,
      listed_with_agent BOOLEAN,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      informational_consent BOOLEAN NOT NULL DEFAULT FALSE,
      marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
      status TEXT NOT NULL DEFAULT 'new',
      source TEXT NOT NULL DEFAULT 'website',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}
