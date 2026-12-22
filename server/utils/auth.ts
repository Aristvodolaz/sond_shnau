import { query } from '../database/db'
import type { H3Event } from 'h3'
import { createHash, randomBytes } from 'node:crypto'

export const SESSION_SECONDS = 7 * 24 * 60 * 60

export function generateToken(): string {
  return randomBytes(32).toString('base64url')
}

// Only the hash is stored: a leaked database does not give away live sessions
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export async function createSession(userId: number): Promise<string> {
  const token = generateToken()
  await query('DELETE FROM sessions WHERE expires_at < now()')
  await query(
    'INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, now() + make_interval(secs => $3))',
    [hashToken(token), userId, SESSION_SECONDS]
  )
  return token
}

export async function validateSession(token: string): Promise<number | null> {
  const result = await query<{ user_id: number }>(
    'SELECT user_id FROM sessions WHERE token = $1 AND expires_at > now()',
    [hashToken(token)]
  )
  return result.rows[0]?.user_id ?? null
}

export async function requireAuth(event: H3Event): Promise<number> {
  const token = getCookie(event, 'admin_token')
  const userId = token ? await validateSession(token) : null
  if (!userId) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }
  return userId
}
