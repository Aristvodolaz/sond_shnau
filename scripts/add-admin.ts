/** Adds an admin or changes a password. Usage: npm run admin:add -- <username> <password> */
import { query, pool } from '../server/database/db'
import { hashPassword } from '../server/utils/password'

const [username, password] = process.argv.slice(2)
if (!username || !password) {
  console.error('Usage: npm run admin:add -- <username> <password>')
  process.exit(1)
}

const result = await query<{ id: number }>(
  `INSERT INTO users (username, password) VALUES ($1, $2)
   ON CONFLICT (username) DO UPDATE SET password = $2 RETURNING id`,
  [username, hashPassword(password)]
)
// A password change logs out existing sessions
await query('DELETE FROM sessions WHERE user_id = $1', [result.rows[0].id])
console.log(`✅ Saved "${username}". If 2FA is not set up yet: npm run admin:2fa -- ${username}`)
await pool.end()
