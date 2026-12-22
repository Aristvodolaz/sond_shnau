import { query } from '~/server/database/db'
import { requireAuth } from '~/server/utils/auth'
import { validBody } from '~/server/utils/validate'
import { seoSchema } from '~/server/utils/schemas'
import { ensureSeoTable } from '~/server/utils/seoStore'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const d = await validBody(event, seoSchema)
  await ensureSeoTable()

  const values = [d.title, d.description, d.og_title, d.og_description, d.og_image, d.canonical]
  if (!d.noindex && values.every((v) => !v)) {
    await query('DELETE FROM seo_overrides WHERE path = $1', [d.path])
    return { success: true, override: null }
  }
  const result = await query(`
    INSERT INTO seo_overrides (path, title, description, og_title, og_description, og_image, canonical, noindex, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
    ON CONFLICT (path) DO UPDATE SET title = $2, description = $3, og_title = $4, og_description = $5,
      og_image = $6, canonical = $7, noindex = $8, updated_at = NOW()
    RETURNING *
  `, [d.path, ...values, d.noindex])
  return { success: true, override: result.rows[0] }
})
