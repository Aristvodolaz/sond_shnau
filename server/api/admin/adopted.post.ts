import { query } from '../../database/db'
import { requireAuth } from '~/server/utils/auth'
import { apiCache } from '~/server/utils/cache'
import { validBody } from '~/server/utils/validate'
import { adoptedSchema } from '~/server/utils/schemas'

export default defineEventHandler(async (event) => {
  // Require authentication
  await requireAuth(event)

  const { name, type, year, city, photo, adoptionDate, forumUrl } = await validBody(event, adoptedSchema)

  try {
    // Insert new adopted dog
    const result = await query(
      `INSERT INTO adopted (name, type, year, city, photo, adoption_date, forum_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, type, year, city, photo, adoption_date as "adoptionDate", forum_url as "forumUrl"`,
      [name, type, year, city, photo, adoptionDate || null, forumUrl || null]
    )

    apiCache.invalidate('adopted:')

    return result.rows[0]
  } catch (error) {
    console.error('Error creating adopted dog:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to create adopted dog'
    })
  }
})

