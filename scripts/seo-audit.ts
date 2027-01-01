/**
 * Crawls a running build and fails on SEO regressions.
 * Usage: npm run seo:audit -- http://localhost:3000   (the public domain in the pages may differ from BASE)
 */
import { SITE_URL } from '../utils/seo'

const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '')
const errors: string[] = []
const warnings: string[] = []
const get = (path: string) => fetch(base + path, { redirect: 'manual' })
const pick = (html: string, re: RegExp) => html.match(re)?.[1]?.trim() ?? ''
const local = (url: string) => url.replace(SITE_URL, '') || '/'

const robots = await (await get('/robots.txt')).text()
if (!/^Sitemap: /m.test(robots)) errors.push('robots.txt: no Sitemap line')
if (/^Disallow: \/$/m.test(robots.split(/\n\s*\n/)[0])) errors.push('robots.txt: the whole site is closed for search engines')

const sitemap = await get('/sitemap.xml')
const locs = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => local(m[1]))
if (sitemap.status !== 200 || !locs.length) errors.push(`sitemap.xml: status ${sitemap.status}, ${locs.length} URLs`)

const inSitemap = new Set(locs)
const linked = new Set<string>(['/'])
const queue = [...new Set(['/', ...locs])]
const seen = new Set(queue)
const titles = new Map<string, string>()
const descriptions = new Map<string, string>()

while (queue.length && seen.size < 2000) {
  const path = queue.shift()!
  const res = await get(path)
  if (res.status >= 300 && res.status < 400) {
    errors.push(`${path}: redirects to ${res.headers.get('location')} (link or sitemap points at a redirect)`)
    continue
  }
  if (res.status !== 200) {
    errors.push(`${path}: status ${res.status}`)
    continue
  }
  if (!res.headers.get('content-type')?.includes('text/html')) continue
  const html = await res.text()

  for (const m of html.matchAll(/<a\b[^>]*?\shref="(\/[^"#]*)"/g)) {
    const link = m[1].replace(/&amp;/g, '&')
    if (link.startsWith('//') || /^\/(api|fond-office|forum|_nuxt|_ipx)(\/|$)/.test(link) || /\.\w{2,4}$/.test(link)) continue
    const target = link.split('?')[0] || '/'
    linked.add(target)
    if (!seen.has(target)) { seen.add(target); queue.push(target) }
  }
  if (/<img(?![^>]*\salt[\s=>])[^>]*>/i.test(html.replace(/<noscript>[\s\S]*?<\/noscript>/g, ''))) errors.push(`${path}: <img> without alt`)

  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html)
  if (noindex) {
    if (inSitemap.has(path)) errors.push(`${path}: noindex but listed in sitemap`)
    continue
  }

  const title = pick(html, /<title>([^<]*)<\/title>/)
  const description = pick(html, /<meta name="description" content="([^"]*)"/)
  const canonical = pick(html, /<link rel="canonical" href="([^"]*)"/)
  const h1 = (html.match(/<h1\b/g) ?? []).length
  if (!title) errors.push(`${path}: no title`)
  if (!description) errors.push(`${path}: no description`)
  if (h1 !== 1) errors.push(`${path}: ${h1} H1 tags`)
  if (!canonical) errors.push(`${path}: no canonical`)
  else if (inSitemap.has(path) && decodeURI(local(canonical)) !== decodeURI(path)) errors.push(`${path}: canonical points to ${canonical}`)
  if (!/<html[^>]*\slang="ru"/.test(html)) errors.push(`${path}: no lang="ru"`)
  if (/<h1[^>]*>\s*<\/h1>/.test(html) || html.length < 2000) errors.push(`${path}: empty page`)

  const scripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  if (!scripts.length) errors.push(`${path}: no JSON-LD`)
  for (const s of scripts) {
    try { JSON.parse(s[1]) } catch { errors.push(`${path}: invalid JSON-LD`) }
  }

  for (const [map, value, name] of [[titles, title, 'title'], [descriptions, description, 'description']] as const) {
    const other = map.get(value)
    if (value && other) errors.push(`${path}: same ${name} as ${other}`)
    else map.set(value, path)
  }
}

for (const path of locs) if (!linked.has(path)) warnings.push(`${path}: orphan (in sitemap, no internal link)`)

const missing = await get('/animals/seo-audit-no-such-dog')
if (missing.status !== 404) errors.push(`unknown dog answers ${missing.status} instead of 404`)

console.log(`checked ${seen.size} URLs, sitemap ${locs.length}`)
for (const w of warnings) console.log(`WARN  ${w}`)
for (const e of errors) console.log(`ERROR ${e}`)
console.log(errors.length ? `❌ ${errors.length} errors` : '✅ seo audit passed')
process.exitCode = errors.length ? 1 : 0
