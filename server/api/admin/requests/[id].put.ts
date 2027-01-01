import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'
import { idParam, validBody } from '~/server/utils/validate'
import { requestStatusSchema } from '~/server/utils/schemas'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const id = idParam(event)
  const { status } = await validBody(event, requestStatusSchema)

  const result = await query('UPDATE adoption_requests SET status = $1 WHERE id = $2', [status, id])
  if (!result.rowCount) throw createError({ statusCode: 404, message: 'Заявка не найдена' })

  return { success: true }
})
