import { cityGroups } from '~/server/utils/seoPages'

export default defineEventHandler(async () =>
  [...(await cityGroups())]
    .map(([slug, g]) => ({ slug, name: g.name, count: g.dogs.length }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ru'))
)
