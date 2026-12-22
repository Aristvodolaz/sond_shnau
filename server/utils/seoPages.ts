import { query } from '~/server/database/db'
import { apiCache, CACHE_TTL } from '~/server/utils/cache'
import { BREEDS, MIN_DOGS_TO_INDEX_CITY, PAGE_META, breedMeta, cityMeta, clip, dogMeta, normalizeCity, storyTitle } from '~/utils/seo'

export interface SitePage {
  path: string
  title: string
  description: string
  group: 'pages' | 'dogs' | 'breeds' | 'cities' | 'news' | 'stories'
  /** Real content change date; omitted when unknown */
  lastmod?: string
}

const day = (v: unknown) => {
  const d = v ? new Date(v as string) : null
  return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : undefined
}

const allDogs = async () => (await query<Record<string, any>>('SELECT * FROM dogs ORDER BY date_added DESC, id DESC')).rows

/** Dogs still looking for a home, by region. Cached under 'dogs:' so dog edits reset it */
export async function cityGroups() {
  const cached = apiCache.get<Map<string, { name: string; dogs: Record<string, any>[] }>>('dogs:cities')
  if (cached) return cached.data
  const rows = (await allDogs()).filter((dog) => dog.status !== 'trial')
  const groups = new Map<string, { name: string; dogs: Record<string, any>[] }>()
  for (const dog of rows) {
    const city = normalizeCity(dog.city)
    if (!city) continue
    const group = groups.get(city.slug) ?? { name: city.name, dogs: [] }
    group.dogs.push(dog)
    groups.set(city.slug, group)
  }
  apiCache.set('dogs:cities', groups, CACHE_TTL.LIST)
  return groups
}

/** Every page worth indexing: used by the sitemap, llms.txt and the SEO admin screen */
export async function sitePages(): Promise<SitePage[]> {
  const [cities, dogs, news, stories] = await Promise.all([
    cityGroups(),
    allDogs(),
    query<Record<string, any>>('SELECT slug, title, preview, updated_at FROM news WHERE published = true ORDER BY date DESC'),
    query<Record<string, any>>('SELECT slug, dog_name, part, preview, updated_at FROM stories ORDER BY year DESC, part ASC')
  ])
  return [
    ...Object.entries(PAGE_META).map(([path, meta]): SitePage => ({ path, ...meta, group: 'pages' })),
    ...dogs.map((d): SitePage => {
      const { title, description } = dogMeta(d as any)
      return { path: `/animals/${d.slug}`, title, description, group: 'dogs', lastmod: day(d.updated_at) }
    }),
    ...BREEDS.filter((b) => dogs.some((d) => d.type === b.type && d.status !== 'trial')).map((b): SitePage => ({
      path: `/breeds/${b.slug}`, ...breedMeta(b), group: 'breeds'
    })),
    ...[...cities].filter(([, g]) => g.dogs.length >= MIN_DOGS_TO_INDEX_CITY).map(([slug, g]): SitePage => ({
      path: `/cities/${slug}`, ...cityMeta(g.name), group: 'cities'
    })),
    ...news.rows.map((n): SitePage => ({
      path: `/news/${n.slug}`, title: n.title, description: clip(n.preview, 200), group: 'news', lastmod: day(n.updated_at)
    })),
    ...stories.rows.map((s): SitePage => ({
      path: `/stories/${s.slug}`, title: storyTitle(s.dog_name, s.part), description: clip(s.preview, 200), group: 'stories', lastmod: day(s.updated_at)
    }))
  ]
}
