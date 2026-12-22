import { createHmac, randomBytes } from 'node:crypto'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export function generateTotpSecret(): string {
  return Array.from(randomBytes(32), (b) => ALPHABET[b % 32]).join('')
}

function base32Decode(secret: string): Buffer {
  let bits = ''
  for (const c of secret.toUpperCase()) bits += ALPHABET.indexOf(c).toString(2).padStart(5, '0')
  return Buffer.from((bits.match(/.{8}/g) || []).map((b) => parseInt(b, 2)))
}

/** RFC 6238: SHA-1, 6 digits, 30 s */
export function totpCode(secret: string, step: number): string {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const mac = createHmac('sha1', base32Decode(secret)).update(counter).digest()
  const offset = mac[mac.length - 1] & 0x0f
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0')
}

/** Returns the matched time step (±30 s clock drift) or null */
export function matchTotp(secret: string, code: string, now = Date.now()): number | null {
  const current = Math.floor(now / 30_000)
  return [current, current - 1, current + 1].find((step) => totpCode(secret, step) === code) ?? null
}
