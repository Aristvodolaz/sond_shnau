import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'
import { validBody } from '~/server/utils/validate'
import { newsSchema } from '~/server/utils/schemas'
import { apiCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const data = await validBody(event, newsSchema)

  const result = await query<{ id: number }>(`
    INSERT INTO news (slug, title, date, preview, content, image, published)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id
  `, [
    data.slug, data.title, data.date, data.preview, data.content,
    data.image || null, data.published
  ])

  apiCache.invalidate('news:')

  return { id: result.rows[0].id, success: true }
})

