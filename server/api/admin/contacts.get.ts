import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'

const DEFAULT_CONTACTS = {
  phones: [
    { number: '+7 903 739 5049', name: 'Ирина' },
    { number: '+7 911 941 2205', name: 'Ирина' },
    { number: '+7 968 596 4053', name: 'Ася' }
  ],
  email: 'pet-help@mail.ru',
  hours: '10:00–20:00 МСК'
}

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const result = await query(`SELECT value FROM site_settings WHERE key = 'contacts'`)
  if (result.rows.length > 0) {
    return result.rows[0].value
  }
  return DEFAULT_CONTACTS
})
