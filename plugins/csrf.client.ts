import { csrfHeaders } from '../utils/csrf'

// Every same-origin request carries the token the server checks on state-changing requests.
// Patched on window.fetch: Nuxt 4's auto-imported $fetch no longer picks up a replaced globalThis.$fetch
export default defineNuxtPlugin(() => {
  const nativeFetch = window.fetch.bind(window)
  window.fetch = (input, init) => {
    const request = new Request(input, init)
    if (new URL(request.url).origin === location.origin) {
      for (const [name, value] of Object.entries(csrfHeaders())) request.headers.set(name, value)
    }
    return nativeFetch(request)
  }
})
