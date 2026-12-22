import type { H3Event } from 'h3'
import type { z } from 'zod'

export async function validBody<T extends z.ZodTypeAny>(event: H3Event, schema: T): Promise<z.output<T>> {
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    throw createError({ statusCode: 400, message: `Неверные данные: ${issue.path.join('.')} ${issue.message}` })
  }
  return parsed.data
}

export function idParam(event: H3Event): number {
  const id = getRouterParam(event, 'id') || ''
  if (!/^\d{1,9}$/.test(id)) throw createError({ statusCode: 400, message: 'Invalid id' })
  return Number(id)
}
