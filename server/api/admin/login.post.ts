import { query } from '~/server/database/db'
import { createSession, SESSION_SECONDS } from '~/server/utils/auth'
import { hashPassword, isLegacyHash, verifyPassword } from '~/server/utils/password'
import { matchTotp } from '~/server/utils/totp'
import { rateLimit } from '~/server/utils/rateLimit'
import { validBody } from '~/server/utils/validate'
import { loginSchema } from '~/server/utils/schemas'

export default defineEventHandler(async (event) => {
  await rateLimit(event, 'login', 5, 15 * 60)
  const { username, password, code } = await validBody(event, loginSchema)

  const result = await query<{ id: number; password: string; totp_secret?: string | null }>(
    'SELECT * FROM users WHERE username = $1',
    [username]
  )
  const user = result.rows[0]
  const passwordOk = await verifyPassword(password, user?.password)

  // 2FA is mandatory: an account without a secret cannot log in (npm run admin:2fa)
  const step = passwordOk && user?.totp_secret ? matchTotp(user.totp_secret, code) : null
  // Each code works once
  const fresh = step !== null && (await query(
    'UPDATE users SET totp_last_step = $1 WHERE id = $2 AND COALESCE(totp_last_step, 0) < $1',
    [step, user.id]
  )).rowCount === 1

  if (!fresh) {
    throw createError({ statusCode: 401, message: 'Неверный логин, пароль или код' })
  }

  // Passwords longer than bcrypt accepts or shorter than the policy stay legacy until changed
  if (isLegacyHash(user.password) && password.length >= 12 && Buffer.byteLength(password) <= 72) {
    await query('UPDATE users SET password = $1 WHERE id = $2', [hashPassword(password), user.id])
  }

  setCookie(event, 'admin_token', await createSession(user.id), {
    httpOnly: true,
    secure: !import.meta.dev,
    sameSite: 'strict',
    maxAge: SESSION_SECONDS,
    path: '/'
  })

  return { success: true }
})
