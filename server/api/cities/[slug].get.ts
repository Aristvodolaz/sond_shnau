import { cityGroups } from '~/server/utils/seoPages'
import { mapDogRow } from '~/server/utils/dogMapper'

export default defineEventHandler(async (event) => {
  const group = (await cityGroups()).get(getRouterParam(event, 'slug') || '')
  if (!group) throw createError({ statusCode: 404, message: 'City not found' })
  return { name: group.name, dogs: group.dogs.map(mapDogRow) }
})
