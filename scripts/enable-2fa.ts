/** Enables or re-issues 2FA for an admin. Usage: npm run admin:2fa -- <username> */
import { query, pool } from '../server/database/db'
import { generateTotpSecret } from '../server/utils/totp'

const username = process.argv[2]
if (!username) {
  console.error('Usage: npm run admin:2fa -- <username>')
  process.exit(1)
}

await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS totp_secret TEXT')
await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS totp_last_step BIGINT')
const secret = generateTotpSecret()
const result = await query<{ id: number }>(
  'UPDATE users SET totp_secret = $1, totp_last_step = NULL WHERE username = $2 RETURNING id',
  [secret, username]
)
if (!result.rows.length) {
  console.error(`User "${username}" not found`)
  process.exit(1)
}
await query('DELETE FROM sessions WHERE user_id = $1', [result.rows[0].id])

console.log('Добавьте ключ в приложение-аутентификатор (Google Authenticator, Яндекс Ключ и т.п.):')
console.log(`  Ключ: ${secret}`)
console.log(`  URI:  otpauth://totp/fond:${encodeURIComponent(username)}?secret=${secret}&issuer=fond`)
await pool.end()
