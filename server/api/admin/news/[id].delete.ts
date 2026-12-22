import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'
import { idParam } from '~/server/utils/validate'
import { apiCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const id = idParam(event)
  
  await query('DELETE FROM news WHERE id = $1', [id])

  apiCache.invalidate('news:')

  return { success: true }
})

