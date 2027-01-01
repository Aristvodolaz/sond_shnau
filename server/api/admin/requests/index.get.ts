import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const result = await query(`
    SELECT r.id, r.applicant_name, r.phone, r.email, r.message, r.preferred_channel, r.status, r.created_at,
           d.name AS dog_name, d.slug AS dog_slug
    FROM adoption_requests r
    LEFT JOIN dogs d ON d.id = r.dog_id
    ORDER BY r.created_at DESC, r.id DESC
  `)
  return result.rows
})
