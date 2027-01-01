import { query } from '~/server/database/db'
import { BREEDS } from '~/utils/seo'

/** Breeds that have dogs in the catalog, for its filter */
export default defineEventHandler(async () => {
  const { rows } = await query<{ type: string; count: number }>('SELECT type, COUNT(*)::int AS count FROM dogs GROUP BY type')
  return BREEDS
    .map((b) => ({ slug: b.slug, type: b.type, name: b.plural, count: rows.find((r) => r.type === b.type)?.count ?? 0 }))
    .filter((b) => b.count > 0)
})
