import { query } from '~/server/database/db'
import { cityGroups } from '~/server/utils/seoPages'
import { normalizeCity } from '~/utils/seo'

/** Counts include dogs on trial, as the catalog filter does; cityGroups() leaves them out */
export default defineEventHandler(async () => {
  const [groups, dogs] = await Promise.all([cityGroups(), query<{ city: string }>('SELECT city FROM dogs')])
  const slugs = dogs.rows.map((d) => normalizeCity(d.city)?.slug)
  return [...groups]
    .map(([slug, g]) => ({ slug, name: g.name, count: slugs.filter((s) => s === slug).length }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ru'))
})
