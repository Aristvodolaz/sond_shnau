import type { H3Event } from 'h3'
import { query } from '~/server/database/db'
import { mapDogRow } from '~/server/utils/dogMapper'
import { normalizeCity } from '~/utils/seo'
import type { AnimalListResponse } from '~/types'

export interface AnimalsQuery {
  city?: string
  type?: string
  status?: string
  age?: string
  q?: string
  page: number
  pageSize: number
  sort: 'date_desc' | 'date_asc'
  /** List of IDs to filter by */
  ids?: string[]
  /** When true, ignore pagination and return full list (legacy /api/dogs) */
  legacyAll?: boolean
}

function parsePositiveInt(value: string | undefined, fallback: number, max?: number): number {
  const n = Number.parseInt(String(value || ''), 10)
  if (Number.isNaN(n) || n < 1) return fallback
  if (max != null && n > max) return max
  return n
}

function ageBucketRange(bucket: string): { min: number; max: number } | null {
  switch (bucket) {
    case 'puppy':
      return { min: 0, max: 12 }
    case 'young':
      return { min: 13, max: 36 }
    case 'adult':
      return { min: 37, max: 84 }
    case 'senior':
      return { min: 85, max: 600 }
    default:
      return null
  }
}

export function parseAnimalsQuery(event: H3Event): AnimalsQuery {
  const q = getQuery(event) as Record<string, string | string[] | undefined>
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined

  return {
    city: first(q.city)?.slice(0, 100),
    type: first(q.type) || first(q.breed),
    status: first(q.status),
    age: first(q.age),
    q: first(q.q)?.slice(0, 100),
    page: parsePositiveInt(first(q.page) as string | undefined, 1, 10_000),
    pageSize: parsePositiveInt(first(q.pageSize) as string | undefined, 12, 48),
    sort: first(q.sort) === 'date_asc' ? 'date_asc' : 'date_desc',
    ids: (Array.isArray(q.ids) ? q.ids : q.ids?.split(','))?.filter(id => /^\d{1,9}$/.test(id)).slice(0, 200),
    legacyAll: first(q.legacyAll) === '1' || first(q.all) === '1'
  }
}

/** Fetches filtered animals from DB; throws createError if DB unavailable */
export async function fetchAnimalsList(opts: AnimalsQuery): Promise<AnimalListResponse> {
  const conditions: string[] = []
  const params: unknown[] = []
  let i = 1

  if (opts.city) {
    const city = opts.city.trim()
    // A region from the city list covers every spelling in the dog forms: "Тульская обл.", "Мск"
    const spellings = (await query<{ city: string }>('SELECT DISTINCT city FROM dogs')).rows
      .map((r) => r.city)
      .filter((c) => normalizeCity(c)?.name.toLowerCase() === city.toLowerCase())
    conditions.push(spellings.length ? `city = ANY($${i})` : `city ILIKE $${i}`)
    params.push(spellings.length ? spellings : `%${city}%`)
    i++
  }

  if (opts.type && opts.type !== 'all') {
    conditions.push(`type = $${i}`)
    params.push(opts.type)
    i++
  }

  if (opts.status && opts.status !== 'all') {
    const statuses = opts.status.split(',').map(s => s.trim()).filter(Boolean)
    if (statuses.length === 1) {
      conditions.push(`status = $${i}`)
      params.push(statuses[0])
      i++
    } else if (statuses.length > 1) {
      conditions.push(`status = ANY($${i})`)
      params.push(statuses)
      i++
    }
  }

  const range = opts.age && opts.age !== 'all' ? ageBucketRange(opts.age) : null
  if (range) {
    const ageMonthsExpr = `COALESCE(age_months, CASE
      WHEN age ~* 'год|лет' THEN round(replace(substring(age FROM '[0-9]+[,.]?[0-9]*'), ',', '.')::numeric * 12)::integer
      WHEN age ~* 'мес' THEN round(replace(substring(age FROM '[0-9]+[,.]?[0-9]*'), ',', '.')::numeric)::integer
      ELSE NULL
    END)`
    conditions.push(`(${ageMonthsExpr} >= $${i} AND ${ageMonthsExpr} <= $${i + 1})`)
    params.push(range.min, range.max)
    i += 2
  }

  if (opts.q && opts.q.trim()) {
    const term = `%${opts.q.trim().replace(/%/g, '\\%')}%`
    conditions.push(
      `(name ILIKE $${i} OR city ILIKE $${i + 1} OR description ILIKE $${i + 2} OR character ILIKE $${i + 3} OR COALESCE(story,'') ILIKE $${i + 4})`
    )
    params.push(term, term, term, term, term)
    i += 5
  }
  
  if (opts.ids && opts.ids.length > 0) {
    conditions.push(`id = ANY($${i})`)
    params.push(opts.ids)
    i++
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const orderSql = opts.sort === 'date_asc' ? 'date_added ASC, id ASC' : 'date_added DESC, id DESC'

  try {
    if (opts.legacyAll) {
      const [countResult, listResult] = await Promise.all([
        query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM dogs ${whereSql}`, params),
        query(`SELECT * FROM dogs ${whereSql} ORDER BY ${orderSql}`, params)
      ])
      const total = Number.parseInt(countResult.rows[0]?.count || '0', 10)
      return {
        items: listResult.rows.map(r => mapDogRow(r as Record<string, unknown>)),
        total,
        page: 1,
        pageSize: total
      }
    }

    const offset = (opts.page - 1) * opts.pageSize
    const [countResult, listResult] = await Promise.all([
      query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM dogs ${whereSql}`, params),
      query(
        `SELECT * FROM dogs ${whereSql} ORDER BY ${orderSql} LIMIT $${i} OFFSET $${i + 1}`,
        [...params, opts.pageSize, offset]
      )
    ])

    const total = Number.parseInt(countResult.rows[0]?.count || '0', 10)
    return {
      items: listResult.rows.map(r => mapDogRow(r as Record<string, unknown>)),
      total,
      page: opts.page,
      pageSize: opts.pageSize
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' ? 503 : 500,
      statusMessage: 'Failed to fetch animals'
    })
  }
}
