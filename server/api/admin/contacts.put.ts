import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const body = await readBody(event)

  if (!body || !Array.isArray(body.phones)) {
    throw createError({ statusCode: 400, message: 'Неверный формат данных' })
  }

  for (const phone of body.phones) {
    if (!phone.number?.trim() || !phone.name?.trim()) {
      throw createError({ statusCode: 400, message: 'Каждый телефон должен иметь номер и имя' })
    }
  }

  const contacts = {
    phones: body.phones.map((p: any) => ({ number: p.number.trim(), name: p.name.trim() })),
    email: body.email?.trim() || '',
    hours: body.hours?.trim() || ''
  }

  await query(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES ('contacts', $1, NOW())
    ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = NOW()
  `, [JSON.stringify(contacts)])

  return contacts
})
