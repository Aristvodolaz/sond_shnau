import { sitePages, type SitePage } from '~/server/utils/seoPages'
import { allOverrides } from '~/server/utils/seoStore'
import { SITE_NAME, SITE_URL } from '~/utils/seo'

// Experimental (llmstxt.org): no search engine promises to use it. Public page data only, no phones or requests.
export default defineEventHandler(async (event) => {
  const [pages, overrides] = await Promise.all([sitePages(), allOverrides()])
  const byPath = new Map(overrides.map((o) => [o.path, o]))
  const clean = (v: string) => v.replace(/[[\]\r\n]+/g, ' ').trim()
  const section = (name: string, group: SitePage['group']) => {
    const lines = pages
      .filter((p) => p.group === group && !byPath.get(p.path)?.noindex)
      .map((p) => `- [${clean(byPath.get(p.path)?.title || p.title)}](${SITE_URL}${encodeURI(p.path)}): ${clean(byPath.get(p.path)?.description || p.description)}`)
    return lines.length ? `\n## ${name}\n\n${lines.join('\n')}\n` : ''
  }

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=300')
  return `# ${SITE_NAME}\n\n> Пристройство шнауцеров (ризеншнауцеры, миттельшнауцеры, цвергшнауцеры и метисы) в добрые руки, помощь потерявшимся и найденным собакам.\n` +
    section('Разделы сайта', 'pages') + section('Собаки', 'dogs') + section('Породы', 'breeds') +
    section('Города', 'cities') + section('Новости', 'news') + section('Истории', 'stories')
})
