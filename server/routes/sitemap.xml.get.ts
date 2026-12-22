import { sitePages } from '~/server/utils/seoPages'
import { allOverrides } from '~/server/utils/seoStore'
import { SITE_URL } from '~/utils/seo'

export default defineEventHandler(async (event) => {
  const [pages, overrides] = await Promise.all([sitePages(), allOverrides()])
  // Pages hidden or pointed elsewhere by the admin must not be listed
  const hidden = new Set(overrides.filter((o) => o.noindex || o.canonical).map((o) => o.path))
  const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
  const urls = pages
    .filter((p) => !hidden.has(p.path))
    .map((p) => `<url><loc>${esc(SITE_URL + encodeURI(p.path))}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`)

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=300')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
})
