import type { H3Event } from 'h3'
import { query } from '../database/db'

// Counters live in PostgreSQL: PM2 runs several processes, in-memory limits would multiply
let tableReady: Promise<unknown> | null = null

/** X-Real-IP is trusted only when the request comes from the local reverse proxy */
function clientIp(event: H3Event): string {
  const peer = event.node.req.socket.remoteAddress || 'unknown'
  const viaProxy = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(peer)
  return (viaProxy && getHeader(event, 'x-real-ip')) || peer
}

export async function rateLimit(event: H3Event, name: string, limit: number, windowSeconds: number) {
  tableReady ||= query(`CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at TIMESTAMPTZ NOT NULL)`).catch((error) => {
    tableReady = null
    throw error
  })
  await tableReady
  await query('DELETE FROM rate_limits WHERE reset_at < now()')
  const result = await query<{ count: number }>(
    `INSERT INTO rate_limits (key, count, reset_at) VALUES ($1, 1, now() + make_interval(secs => $2))
     ON CONFLICT (key) DO UPDATE SET count = rate_limits.count + 1
     RETURNING count`,
    [`${name}:${clientIp(event)}`, windowSeconds]
  )
  if (result.rows[0].count > limit) {
    setHeader(event, 'Retry-After', windowSeconds)
    throw createError({ statusCode: 429, message: 'Слишком много попыток. Повторите позже.' })
  }
}
