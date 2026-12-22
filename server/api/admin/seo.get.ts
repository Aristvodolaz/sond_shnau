import { requireAuth } from '~/server/utils/auth'
import { sitePages } from '~/server/utils/seoPages'
import { allOverrides } from '~/server/utils/seoStore'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const [pages, overrides] = await Promise.all([sitePages(), allOverrides()])
  const byPath = new Map(overrides.map((o) => [o.path, o]))
  return pages.map((p) => ({ ...p, override: byPath.get(p.path) ?? null }))
})
