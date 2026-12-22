// Pure SEO helpers shared by pages and server routes. Only facts from the database go into texts.

export const SITE_URL = 'https://pet-help.ru'
export const SITE_NAME = 'Фонд помощи шнауцерам'
export const DEFAULT_OG_IMAGE = '/images/logo/logo.png'

export const BREEDS = [
  { slug: 'rizenshnautser', type: 'riesenschnauzer', name: 'Ризеншнауцер', plural: 'Ризеншнауцеры' },
  { slug: 'mittelshnautser', type: 'mittelschnauzer', name: 'Миттельшнауцер', plural: 'Миттельшнауцеры' },
  { slug: 'tsvergshnautser', type: 'zwergschnauzer', name: 'Цвергшнауцер', plural: 'Цвергшнауцеры' },
  { slug: 'metisy', type: 'metis', name: 'Метис шнауцера', plural: 'Метисы шнауцеров' }
] as const

/** A city page with a single dog repeats that dog's card, so it stays out of the index */
export const MIN_DOGS_TO_INDEX_CITY = 2

export const absoluteUrl = (url: string) => (/^https?:\/\//i.test(url) ? url : SITE_URL + (url.startsWith('/') ? url : `/${url}`))

export const clip = (text: string, max = 160) => {
  const t = text.replace(/\s+/g, ' ').trim()
  return t.length <= max ? t : `${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya'
}

export const translit = (s: string) =>
  [...s.toLowerCase()].map((c) => TRANSLIT[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/** Free-text city from the dog form -> one region name and slug. Null when nothing recognisable */
export function normalizeCity(raw: string): { slug: string; name: string } | null {
  const text = (raw || '').trim().replace(/^г(\.\s*|\s+)/i, '').replace(/ё/g, 'е')
  // The region mark usually follows the town, so it is looked for in the whole text
  const region = /московск(ая|ой)|подмосков|(^|[^а-я])мо([^а-я]|$)/i.test(text)
  // "Омск - Москва", "Москва или СПб": the first place is where the dog is
  const first = text.split(/[,(;/]|\s[-—–]\s|\sили\s/)[0].replace(/\.+$/, '').replace(/\sобл\.?$/i, ' область').trim()
  let name = first
  if (region) name = 'Московская область'
  else if (/петерб|питер|^спб/i.test(first)) name = 'Санкт-Петербург'
  else if (/^(москва|москве|мск)/i.test(first)) name = 'Москва'
  const slug = translit(name)
  return slug ? { slug, name } : null
}

/** "4,5" -> "4,5 года", "больше 8" -> "больше 8 лет"; texts that already have a unit stay as they are */
export function ageText(age: string): string {
  const t = (age || '').trim()
  const m = t.match(/^(.*?)(\d+)([,.]\d+)?$/)
  if (!m) return t
  const n = Number(m[2])
  if (n > 30) return t
  if (m[3]) return `${t} года`
  // "больше 1 года", "около 21 года", "до 5 лет"
  if (/больше|более|старше|около|до/i.test(m[1])) return `${t} ${n % 10 === 1 && n % 100 !== 11 ? 'года' : 'лет'}`
  const unit = n % 100 >= 11 && n % 100 <= 14 ? 'лет' : n % 10 === 1 ? 'год' : n % 10 >= 2 && n % 10 <= 4 ? 'года' : 'лет'
  return `${t} ${unit}`
}

export const breedByType = (type: string) => BREEDS.find((b) => b.type === type)

interface DogFacts {
  name: string
  type: string
  age: string
  city: string
  status: string
  character?: string
  description?: string
}

export function dogMeta(dog: DogFacts) {
  const breed = breedByType(dog.type)?.name ?? 'Шнауцер'
  const low = breed.toLowerCase()
  const title = {
    trial: `${dog.name} — ${low}, ${dog.city}: на испытательном сроке`,
    foster: `${dog.name} — ${low} на передержке ищет дом, ${dog.city}`,
    pensioner: `${dog.name} — ${low}, ${dog.city}: программа пенсионеров`
  }[dog.status] ?? `${dog.name} — ${low} в добрые руки, ${dog.city}`
  const state = {
    trial: 'Сейчас на испытательном сроке в семье.',
    foster: 'На передержке, ищет дом.',
    pensioner: 'Участник программы пенсионеров.'
  }[dog.status] ?? 'Ищет дом.'
  const description = clip(
    `${dog.name}: ${low}, ${ageText(dog.age)}, ${dog.city}. ${state} ${dog.character || dog.description || ''}`
  )
  return { title, description, alt: `${breed} ${dog.name}, ${dog.city}` }
}

export const breedMeta = (b: (typeof BREEDS)[number]) => ({
  title: `${b.plural} в добрые руки`,
  description: `${b.plural}, которым фонд помогает найти дом: анкеты с возрастом, городом и характером, порядок пристройства.`
})

export const cityMeta = (name: string) => ({
  title: `Шнауцеры ищут дом: ${name}`,
  description: `Анкеты шнауцеров, которые ищут дом (${name}): порода, возраст, характер и контакты куратора.`
})

export interface Crumb {
  name: string
  path: string
}

export function jsonLd(nodes: object[]): string {
  const org = `${SITE_URL}/#organization`
  const graph = [
    {
      '@type': 'Organization',
      '@id': org,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: absoluteUrl(DEFAULT_OG_IMAGE),
      email: 'pet-help@mail.ru',
      sameAs: ['https://vk.com/schnauzerhelp', 'https://t.me/schnauhelp', 'https://dzen.ru/schnauhelp']
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE_NAME, inLanguage: 'ru', publisher: { '@id': org } },
    ...nodes
  ]
  // "<" is escaped so database text can never close the script tag
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

/** Fixed pages: used by the page itself, the sitemap, llms.txt and the SEO admin screen */
export const PAGE_META = {
  '/': { title: 'Шнауцеры в добрые руки', description: 'Фонд помощи шнауцерам: пристройство ризеншнауцеров, миттельшнауцеров и цвергшнауцеров в добрые руки, помощь потерявшимся и найденным собакам.' },
  '/animals': {
    title: 'Шнауцеры ищут дом: анкеты собак',
    description: 'Анкеты ризеншнауцеров, миттельшнауцеров, цвергшнауцеров и метисов, которые ищут дом: город, возраст, характер, контакты куратора.'
  },
  '/about': { title: 'О фонде помощи шнауцерам', description: 'Кто помогает шнауцерам, чем занимается фонд, как устроено пристройство и где прочитать правила.' },
  '/about/rules': { title: 'Правила Фонда', description: 'Правила работы фонда помощи шнауцерам: приём собак, пристройство, работа кураторов, финансовая прозрачность.' },
  '/contacts': { title: 'Контакты', description: 'Как связаться с фондом помощи шнауцерам: телефоны, email, социальные сети.' },
  '/support': { title: 'Помочь шнауцерам', description: 'Как помочь фонду помощи шнауцерам: взять собаку, стать куратором, связаться с командой.' },
  '/useful/adopt': { title: 'Как взять шнауцера в добрые руки', description: 'Как взять шнауцера из фонда: шаги пристройства, требования к будущим владельцам и анкета.' },
  '/useful/give-away': { title: 'Отдать шнауцера: куда обратиться', description: 'Не можете содержать шнауцера? Как передать собаку в фонд, какие нужны сведения и как идёт поиск новой семьи.' },
  '/useful/faq': { title: 'Вопросы и ответы о пристройстве шнауцеров', description: 'Ответы на частые вопросы о фонде помощи шнауцерам, пристройстве и уходе за собаками.' },
  '/useful/legal': { title: 'Права животных и обязанности владельца', description: 'Правовая информация о защите животных, обязанностях владельцев собак и ответственности за жестокое обращение.' },
  '/lost-found': { title: 'Потерялся или найден шнауцер: что делать', description: 'Пошаговые инструкции, если ваш шнауцер потерялся или вы нашли собаку, и контакты для помощи.' },
  '/results/adopted': { title: 'Шнауцеры дома', description: 'Пристроенные шнауцеры: собаки, которые нашли новые семьи.' },
  '/results/memorial': { title: 'В памяти', description: 'Памяти собак, которые ушли, но остались в наших сердцах.' },
  '/results/stories': { title: 'Счастливые истории шнауцеров', description: 'Истории спасения и преображения шнауцеров, которые обрели дом.' },
  '/news': { title: 'Новости', description: 'Новости фонда помощи шнауцерам: объявления о пристройстве и события.' }
} as const

export const storyTitle = (dogName: string, part?: number | null) => `История ${dogName}${part ? `, часть ${part}` : ''}`
