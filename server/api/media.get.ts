import sharp from 'sharp'
import { getObjectFromS3 } from '~/server/utils/storage'
import { isStoragePhotoHost } from '~/server/utils/photoUrl'
import { sniffImage } from '~/server/utils/imageType'

function extractObjectKeyFromUrl(rawUrl: string): string {
  const bucket = process.env.S3_BUCKET || ''
  const parsed = new URL(rawUrl)
  const host = parsed.hostname

  const allowedHosts = new Set<string>([
    'storage.yandexcloud.net',
    ...(process.env.S3_ENDPOINT ? [new URL(process.env.S3_ENDPOINT).hostname] : []),
    ...(process.env.S3_PUBLIC_BASE_URL ? [new URL(process.env.S3_PUBLIC_BASE_URL).hostname] : []),
  ])

  if (!allowedHosts.has(host) && !isStoragePhotoHost(host)) {
    throw createError({
      statusCode: 400,
      message: 'Unsupported media host',
    })
  }

  const path = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''))
  if (!path) {
    throw createError({
      statusCode: 400,
      message: 'Invalid media URL',
    })
  }

  if (bucket && path.startsWith(`${bucket}/`)) {
    return path.slice(bucket.length + 1)
  }

  return path
}

async function streamToBuffer(body: unknown): Promise<Buffer> {
  if (body instanceof Buffer) return body
  if (!body || typeof body !== 'object') return Buffer.alloc(0)

  const readable = body as AsyncIterable<Uint8Array | string>
  const chunks: Buffer[] = []
  for await (const chunk of readable) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

// shortcut: per-process cache of 200 copies; add nginx proxy_cache if media load grows
const copies = new Map<string, Buffer>()

/** Falls back to the original when the file cannot be converted */
async function resizedCopy(cacheKey: string, buffer: Buffer, width: number): Promise<Buffer> {
  const cached = copies.get(cacheKey)
  if (cached) return cached
  try {
    const animated = ((await sharp(buffer).metadata()).pages ?? 1) > 1
    const image = sharp(buffer, { animated, failOn: 'none', limitInputPixels: 100_000_000 })
    const copy = await (animated ? image : image.rotate()).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
    if (copies.size >= 200) copies.delete(copies.keys().next().value!)
    copies.set(cacheKey, copy)
    return copy
  } catch {
    return buffer
  }
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const rawUrl = String(query.url || '')

  if (!rawUrl) {
    throw createError({
      statusCode: 400,
      message: 'url query parameter is required',
    })
  }

  try {
    const key = extractObjectKeyFromUrl(rawUrl)
    const result = await getObjectFromS3(key)

    if (!result.Body) {
      throw createError({ statusCode: 404, message: 'Media not found' })
    }

    const buffer = await streamToBuffer(result.Body)

    if (!buffer.length) {
      throw createError({ statusCode: 404, message: 'Media not found' })
    }

    // The bucket may hold other files; anything that is not an image stays private
    const image = sniffImage(buffer)
    if (!image) {
      throw createError({ statusCode: 404, message: 'Media not found' })
    }

    const width = Number(query.w)
    const body = [480, 960, 1600].includes(width) ? await resizedCopy(`${width}:${result.ETag}:${key}`, buffer, width) : buffer

    setHeader(event, 'Content-Type', body === buffer ? image.mime : 'image/webp')
    setHeader(event, 'Content-Security-Policy', "default-src 'none'; sandbox")
    setHeader(event, 'Content-Length', String(body.length))
    setHeader(event, 'Cache-Control', 'public, max-age=86400, s-maxage=86400')
    if (result.ETag) {
      setHeader(event, 'ETag', body === buffer ? result.ETag : `W/"${result.ETag.replaceAll('"', '')}-${width}"`)
    }

    return body
  } catch (err: unknown) {
    const e = err as { statusCode?: number }
    if (e.statusCode) throw err
    console.error('[media] Failed to load:', rawUrl, err)
    throw createError({ statusCode: 404, message: 'Media not found' })
  }
})
