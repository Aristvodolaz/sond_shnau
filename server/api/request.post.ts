import { query, checkConnection } from '~/server/database/db'
import { rateLimit } from '~/server/utils/rateLimit'
import { validBody } from '~/server/utils/validate'
import { requestSchema } from '~/server/utils/schemas'

export default defineEventHandler(async (event) => {
  const ok = await checkConnection()
  if (!ok) {
    throw createError({ statusCode: 503, statusMessage: 'Database unavailable' })
  }

  await rateLimit(event, 'request', 5, 10 * 60)
  const body = await validBody(event, requestSchema)

  let dogId: number | null = null
  if (body.animalId?.trim()) {
    const idNum = Number(body.animalId)
    if (/^\d{1,9}$/.test(body.animalId)) {
      const check = await query('SELECT id FROM dogs WHERE id = $1', [idNum])
      if (check.rows.length > 0) dogId = idNum
    }
  }

  const res = await query<{ id: number }>(
    `INSERT INTO adoption_requests (dog_id, applicant_name, phone, email, message, preferred_channel)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [
      dogId,
      body.applicantName,
      body.phone,
      body.email || null,
      body.message || null,
      body.preferredChannel
    ]
  )

  return { id: res.rows[0].id, success: true }
})
