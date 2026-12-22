import { csrfHeaders } from '~/utils/csrf'

// Every same-origin $fetch carries the token the server checks on state-changing requests
export default defineNuxtPlugin(() => {
  globalThis.$fetch = globalThis.$fetch.create({
    onRequest({ request, options }) {
      if (typeof request !== 'string' || !request.startsWith('/')) return
      const headers = new Headers(options.headers)
      for (const [name, value] of Object.entries(csrfHeaders())) headers.set(name, value)
      options.headers = headers
    }
  }) as typeof globalThis.$fetch
})
