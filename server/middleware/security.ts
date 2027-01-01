import { randomBytes, timingSafeEqual } from 'node:crypto'

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS']
const MAX_BODY_BYTES = 1024 * 1024

export default defineEventHandler((event) => {
  const method = event.method
  const host = getHeader(event, 'host')

  // The reverse proxy redirects too; this covers a proxy set up without it
  // Not in dev: Nuxt's dev proxy itself sends x-forwarded-proto: http
  if (!import.meta.dev && getHeader(event, 'x-forwarded-proto') === 'http') {
    return sendRedirect(event, `https://${host}${event.path}`, 301)
  }

  if (/^\/(api\/admin|fond-office)(\/|$|\?)/i.test(event.path)) {
    setHeader(event, 'Cache-Control', 'no-store')
    setHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
  }

  const cookie = getCookie(event, 'csrf_token')

  if (SAFE_METHODS.includes(method)) {
    if (!cookie && !event.path.startsWith('/api/')) {
      // Readable by JS on purpose: the client echoes it in a header (double-submit)
      setCookie(event, 'csrf_token', randomBytes(32).toString('base64url'), {
        secure: !import.meta.dev,
        sameSite: 'strict',
        path: '/'
      })
    }
    return
  }

  // Multipart upload has its own, larger limit
  if (!event.path.startsWith('/api/admin/upload')) {
    if (getHeader(event, 'transfer-encoding') || Number(getHeader(event, 'content-length') || 0) > MAX_BODY_BYTES) {
      throw createError({ statusCode: 413, message: 'Слишком большой запрос' })
    }
  }

  const origin = getHeader(event, 'origin')
  if (origin && URL.parse(origin)?.host !== host) {
    throw createError({ statusCode: 403, message: 'Запрос с чужого сайта отклонён' })
  }

  const token = Buffer.from(getHeader(event, 'x-csrf-token') || '')
  const expected = Buffer.from(cookie || '')
  if (!expected.length || token.length !== expected.length || !timingSafeEqual(token, expected)) {
    throw createError({ statusCode: 403, message: 'Сессия формы устарела. Обновите страницу.' })
  }
})
