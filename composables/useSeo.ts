import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, absoluteUrl, clip, jsonLd, type Crumb } from '~/utils/seo'

export interface SeoInput {
  title: string
  description: string
  image?: string
  /** Canonical path when it differs from the current route path */
  path?: string
  noindex?: boolean
  ogType?: 'website' | 'article'
  pageType?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage'
  /** Only for breadcrumbs that are visible on the page */
  crumbs?: Crumb[]
  /** Extra JSON-LD nodes; `about` is merged into the WebPage node */
  nodes?: object[]
  about?: object
  published?: string
  modified?: string
}

/** One place for title, description, canonical, social tags, robots and JSON-LD. Admin overrides win. */
export function useSeo(input: SeoInput | (() => SeoInput)) {
  const route = useRoute()
  const { resolveMediaUrl } = useMediaUrl()
  const base = computed(() => (typeof input === 'function' ? input() : input))
  const path = computed(() => base.value.path ?? (route.path.replace(/\/+$/, '') || '/'))

  const { data: override } = useFetch<Record<string, any> | null>('/api/seo', {
    key: `seo:${route.fullPath}`,
    query: { path }
  })

  const meta = computed(() => {
    const b = base.value
    const o = override.value
    const title = o?.title || b.title
    const description = clip(o?.description || b.description, 200)
    return {
      ...b,
      title,
      description,
      ogTitle: o?.og_title || title,
      ogDescription: o?.og_description || description,
      image: absoluteUrl(resolveMediaUrl(o?.og_image || b.image) || DEFAULT_OG_IMAGE),
      canonical: o?.canonical || SITE_URL + (path.value === '/' ? '/' : path.value),
      noindex: Boolean(b.noindex || o?.noindex)
    }
  })

  useSeoMeta({
    title: () => meta.value.title,
    description: () => meta.value.description,
    ogTitle: () => meta.value.ogTitle,
    ogDescription: () => meta.value.ogDescription,
    ogImage: () => meta.value.image,
    ogUrl: () => meta.value.canonical,
    ogType: () => meta.value.ogType ?? 'website',
    ogSiteName: SITE_NAME,
    ogLocale: 'ru_RU',
    twitterCard: 'summary_large_image',
    twitterTitle: () => meta.value.ogTitle,
    twitterDescription: () => meta.value.ogDescription,
    twitterImage: () => meta.value.image,
    robots: () => (meta.value.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large')
  })

  useHead(() => {
    const m = meta.value
    const page: Record<string, unknown> = {
      '@type': m.pageType ?? 'WebPage',
      '@id': `${m.canonical}#webpage`,
      url: m.canonical,
      name: m.title,
      description: m.description,
      inLanguage: 'ru',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      ...(m.about ? { about: m.about } : {}),
      ...(m.published ? { datePublished: m.published } : {}),
      ...(m.modified ? { dateModified: m.modified } : {})
    }
    const nodes: object[] = [page, ...(m.nodes ?? [])]
    if (m.crumbs?.length) {
      page.breadcrumb = { '@id': `${m.canonical}#breadcrumb` }
      nodes.push({
        '@type': 'BreadcrumbList',
        '@id': `${m.canonical}#breadcrumb`,
        itemListElement: m.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.path) }))
      })
    }
    return {
      link: [{ rel: 'canonical', href: m.canonical }],
      script: m.noindex ? [] : [{ key: 'ld', type: 'application/ld+json', innerHTML: jsonLd(nodes) }]
    }
  })
}
