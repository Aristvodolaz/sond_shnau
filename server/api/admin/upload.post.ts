import sharp from 'sharp'
import { requireAuth } from '~/server/utils/auth'
import { query } from '~/server/database/db'
import { uploadBufferToS3 } from '~/server/utils/storage'
import { sniffImage } from '~/server/utils/imageType'
import { rateLimit } from '~/server/utils/rateLimit'

// Must stay below reverse-proxy limits (nginx default is 1m — raise client_max_body_size on the server)
const DEFAULT_MAX_MB = 25
const allowedMimeTypes =
  process.env.UPLOAD_ALLOWED_MIME?.split(',').map((t) => t.trim()) ||
  ['image/jpeg', 'image/png', 'image/webp']

const maxSizeBytes =
  (Number(process.env.UPLOAD_MAX_FILE_SIZE_MB || DEFAULT_MAX_MB) || DEFAULT_MAX_MB) *
  1024 *
  1024
const UPLOAD_LIMIT_PER_MINUTE = Number(process.env.UPLOAD_RATE_LIMIT_PER_MINUTE || '20')

async function stripMetadata(buffer: Buffer) {
  const animated = ((await sharp(buffer).metadata()).pages ?? 1) > 1
  // Slightly damaged photos that browsers can show are still accepted
  const image = sharp(buffer, { animated, failOn: 'none', limitInputPixels: 100_000_000 })
  return (animated ? image : image.rotate()).toBuffer()
}

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  await rateLimit(event, 'upload', UPLOAD_LIMIT_PER_MINUTE, 60)

  // Reject before buffering the body; 64 KB covers multipart framing
  const length = Number(getHeader(event, 'content-length'))
  if (!length || length > maxSizeBytes + 65536) {
    throw createError({ statusCode: 413, message: `File is too large. Max size is ${maxSizeBytes / (1024 * 1024)}MB` })
  }

  const formData = await readMultipartFormData(event)

  if (!formData) {
    throw createError({
      statusCode: 400,
      message: 'No form data received',
    })
  }

  const filePart = formData.find((part) => part.name === 'file')

  if (!filePart || !filePart.filename || !filePart.data) {
    throw createError({
      statusCode: 400,
      message: 'File is required (field name: file)',
    })
  }

  const buffer = Buffer.from(filePart.data)

  if (buffer.length === 0) {
    throw createError({
      statusCode: 400,
      message: 'Empty file',
    })
  }

  if (buffer.length > maxSizeBytes) {
    throw createError({
      statusCode: 413,
      message: `File is too large. Max size is ${
        maxSizeBytes / (1024 * 1024)
      }MB`,
    })
  }

  const image = sniffImage(buffer)
  if (!image || !allowedMimeTypes.includes(image.mime)) {
    throw createError({
      statusCode: 400,
      message: 'Only JPG, PNG and WEBP images are allowed',
    })
  }

  // The stored name keeps the original stem but gets the extension that matches the content
  const stem = filePart.filename.replace(/\.[^.]*$/, '').slice(0, 80)
  // Re-encoding applies the EXIF rotation and drops all metadata, including GPS
  const clean = await stripMetadata(buffer).catch(() => {
    throw createError({ statusCode: 400, message: 'Image is damaged or unreadable' })
  })
  const uploaded = await uploadBufferToS3(clean, image.mime, `${stem}.${image.ext}`)

  const result = await query<{ id: number }>(
    `
      INSERT INTO media (key, url, mime_type, size)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `,
    [uploaded.key, uploaded.url, uploaded.mimeType, uploaded.size],
  )

  const mediaId = result.rows[0].id

  return {
    id: mediaId,
    url: uploaded.url,
    mimeType: uploaded.mimeType,
    size: uploaded.size,
  }
}
)

