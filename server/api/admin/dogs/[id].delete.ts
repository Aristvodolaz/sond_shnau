import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'
import { idParam } from '~/server/utils/validate'
import { apiCache } from '~/server/utils/cache'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const id = idParam(event)
  
  await query('DELETE FROM dogs WHERE id = $1', [id])

  apiCache.invalidate('dogs:')
  apiCache.invalidate('animals:')

  return { success: true }
})

