export function csrfHeaders(): Record<string, string> {
  const token = document.cookie.match(/(?:^|; )csrf_token=([^;]+)/)?.[1]
  return token ? { 'x-csrf-token': token } : {}
}
