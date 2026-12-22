import { query } from '~/server/database/db'

export interface SeoOverride {
  path: string
  title: string | null
  description: string | null
  og_title: string | null
  og_description: string | null
  og_image: string | null
  canonical: string | null
  noindex: boolean
}

let ready: Promise<unknown> | undefined

/** Additive table; to roll back: DROP TABLE seo_overrides */
export function ensureSeoTable() {
  return (ready ??= query(`
    CREATE TABLE IF NOT EXISTS seo_overrides (
      path VARCHAR(500) PRIMARY KEY,
      title TEXT, description TEXT, og_title TEXT, og_description TEXT, og_image TEXT, canonical TEXT,
      noindex BOOLEAN NOT NULL DEFAULT false,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`).catch((error) => {
    ready = undefined
    throw error
  }))
}

export async function allOverrides(): Promise<SeoOverride[]> {
  await ensureSeoTable()
  return (await query<SeoOverride>('SELECT * FROM seo_overrides')).rows
}
