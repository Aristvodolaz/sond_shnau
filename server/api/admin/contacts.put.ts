import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'
import { validBody } from '~/server/utils/validate'
import { contactsSchema } from '~/server/utils/schemas'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const contacts = await validBody(event, contactsSchema)

  await query(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES ('contacts', $1, NOW())
    ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = NOW()
  `, [JSON.stringify(contacts)])

  return contacts
})
