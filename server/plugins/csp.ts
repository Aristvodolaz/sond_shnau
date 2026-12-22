import { randomBytes } from 'node:crypto'
import { addScriptNonce } from '../utils/nonce'

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('render:response', (response) => {
    delete response.headers?.['x-powered-by']
  })

  // Vite's dev server needs inline scripts and websockets
  if (import.meta.dev) return

  nitro.hooks.hook('render:html', (html, { event }) => {
    const nonce = randomBytes(16).toString('base64')
    // Only framework-generated sections get the nonce, never the rendered body with user content
    for (const key of ['head', 'bodyPrepend', 'bodyAppend'] as const) {
      html[key] = html[key].map((chunk) => addScriptNonce(chunk, nonce))
    }
    setResponseHeader(event, 'Content-Security-Policy', [
      "default-src 'self'",
      `script-src 'self' 'nonce-${nonce}' https://mc.yandex.ru https://mc.yandex.com https://yastatic.net`,
      // The one inline handler <NuxtImg> renders
      "script-src-attr 'unsafe-hashes' 'sha256-bwK6T5wZVTANitXbrTsel7kl/PyCjCd/Dq5Qoz3imjM='",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https://mc.yandex.ru https://mc.yandex.com wss://mc.yandex.ru",
      "frame-src https://mc.yandex.ru",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; '))
  })
})
