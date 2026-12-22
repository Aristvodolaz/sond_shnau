function isProxiedStorageHost(hostname: string): boolean {
  if (hostname === 'storage.yandexcloud.net') return true
  if (hostname.endsWith('.storage.yandexcloud.net')) return true
  return false
}

function toAbsoluteStorageUrl(url: string, publicBase: string): string {
  const trimmed = url.trim()
  if (!trimmed) return ''

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }

  if (trimmed.startsWith('/')) {
    return trimmed
  }

  const base = publicBase.replace(/\/$/, '')
  if (base) {
    return `${base}/${trimmed.replace(/^\/+/, '')}`
  }

  return trimmed
}

export const useMediaUrl = () => {
  // Read during setup: resolveMediaUrl also runs inside head computeds, where Nuxt context is gone
  const publicBase = String(useRuntimeConfig().public.s3PublicBaseUrl || '')

  /** width is honoured only for storage photos served through /api/media (480, 960 or 1600) */
  const resolveMediaUrl = (url?: string | null, width?: number): string => {
    if (!url?.trim()) return ''

    const absolute = toAbsoluteStorageUrl(url, publicBase)
    if (!absolute) return ''

    if (absolute.startsWith('/') && !absolute.startsWith('//')) {
      return absolute
    }

    try {
      const parsed = new URL(absolute)
      if (isProxiedStorageHost(parsed.hostname)) {
        return `/api/media?url=${encodeURIComponent(absolute)}${width ? `&w=${width}` : ''}`
      }
    } catch {
      return absolute
    }

    return absolute
  }

  return { resolveMediaUrl }
}
