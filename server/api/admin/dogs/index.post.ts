import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'
import { validBody } from '~/server/utils/validate'
import { dogSchema } from '~/server/utils/schemas'
import { apiCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const data = await validBody(event, dogSchema)

  const result = await query<{ id: number }>(`
    INSERT INTO dogs (
      slug, name, type, age, city,
      curator_name, curator_phone, curator_email, curator_whatsapp, curator_telegram,
      photos, description, features, health, character, story, forum_topic_url,
      status, age_months, date_added
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
    RETURNING id
  `, [
    data.slug, data.name, data.type, data.age, data.city,
    data.curator_name, data.curator_phone, data.curator_email || null,
    data.curator_whatsapp || null, data.curator_telegram || null,
    JSON.stringify(data.photos), data.description ?? '', JSON.stringify(data.features),
    data.health, data.character, data.story ?? '', data.forum_topic_url,
    data.status, data.age_months ?? null, data.date_added
  ])

  apiCache.invalidate('dogs:')
  apiCache.invalidate('animals:')

  return { id: result.rows[0].id, success: true }
})

