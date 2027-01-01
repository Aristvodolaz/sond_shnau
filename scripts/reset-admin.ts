/** Replaces all admins with ADMIN_USERNAME / ADMIN_PASSWORD from .env. Usage: npm run admin:reset */
import { query, pool } from '../server/database/db'
import { hashPassword } from '../server/utils/password'

const username = process.env.ADMIN_USERNAME
const password = process.env.ADMIN_PASSWORD
if (!username || !password) {
  console.error('❌ ADMIN_USERNAME and ADMIN_PASSWORD must be set in .env')
  process.exit(1)
}

// Hash first: a rejected password must not leave the site without an admin
const hash = hashPassword(password)
await query('DELETE FROM users')
await query('INSERT INTO users (username, password) VALUES ($1, $2)', [username, hash])
console.log(`✅ Admin "${username}" created. To enable 2FA (optional): npm run admin:2fa -- ${username}`)
await pool.end()
