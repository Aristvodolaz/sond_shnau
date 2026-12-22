import { METRIKA_ID, track } from '~/utils/analytics'

const AI_SOURCES: Record<string, string> = {
  'chatgpt.com': 'chatgpt', 'chat.openai.com': 'chatgpt', 'perplexity.ai': 'perplexity', 'gemini.google.com': 'gemini',
  'copilot.microsoft.com': 'copilot', 'claude.ai': 'claude', 'alice.yandex.ru': 'alice', 'chat.deepseek.com': 'deepseek'
}

export default defineNuxtPlugin((nuxtApp) => {
  const ym = (...args: unknown[]) => (window as any).ym?.(METRIKA_ID, ...args)

  // ChatGPT marks links with utm_source=chatgpt.com; others are recognised by the referrer host
  const utm = new URLSearchParams(location.search).get('utm_source')
  const referrer = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''
  const ai = AI_SOURCES[utm ?? ''] ?? AI_SOURCES[referrer]
  if (ai) ym('params', { ai_source: ai })

  const router = useRouter()
  const viewed = (path: string) => { if (/^\/animals\/[^/]+$/.test(path)) track('dog_view') }
  nuxtApp.hook('app:mounted', () => viewed(router.currentRoute.value.path))
  router.afterEach((to, from) => {
    if (!from.name || to.path === from.path) return
    viewed(to.path)
  })

  document.addEventListener('click', (event) => {
    const href = (event.target as Element | null)?.closest?.('a[href]')?.getAttribute('href') || ''
    if (/^(tel|mailto):/.test(href)) track('contact_click')
    else if (/^https?:\/\/(t\.me|telegram\.me)\//.test(href)) track('telegram_click')
    else if (/^https?:\/\/(www\.)?vk\.com\//.test(href)) track('vk_click')
  }, { capture: true })
})
