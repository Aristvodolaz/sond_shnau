import { createHash, timingSafeEqual } from 'node:crypto'
import bcrypt from 'bcryptjs'

const ROUNDS = 12
// Compared against when the user does not exist, so response time does not reveal valid logins
const DUMMY_HASH = bcrypt.hashSync('no-such-user', ROUNDS)

export function hashPassword(password: string): string {
  if (password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error('Пароль должен быть от 12 символов и не длиннее 72 байт')
  }
  return bcrypt.hashSync(password, ROUNDS)
}

/** Old accounts still hold an unsalted SHA-256; login rehashes them to bcrypt. */
export const isLegacyHash = (hash: string) => /^[0-9a-f]{64}$/.test(hash)

export async function verifyPassword(password: string, hash: string | undefined): Promise<boolean> {
  if (hash && isLegacyHash(hash)) {
    return timingSafeEqual(createHash('sha256').update(password).digest(), Buffer.from(hash, 'hex'))
  }
  const ok = await bcrypt.compare(password, hash || DUMMY_HASH)
  return ok && Boolean(hash)
}
