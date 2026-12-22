import { query } from '~/server/database/db'
import { ensureSeoTable } from '~/server/utils/seoStore'

export default defineEventHandler(async (event) => {
  const path = String(getQuery(event).path || '').slice(0, 500)
  // An empty object, not null: null turns into 204 and the client would ask again
  if (!path.startsWith('/') || path.includes('\0')) return {}
  await ensureSeoTable()
  const result = await query(
    'SELECT title, description, og_title, og_description, og_image, canonical, noindex FROM seo_overrides WHERE path = $1',
    [path]
  )
  return result.rows[0] ?? {}
})
