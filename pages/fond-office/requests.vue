<template>
  <div>
    <div class="mb-6">
      <h1 class="text-3xl font-display font-semibold text-warm-900">Заявки</h1>
      <p class="mt-1 text-sm text-warm-600">Кто оставил контакты в форме «Хочу забрать». Время московское.</p>
    </div>

    <UiCard v-if="error">
      <p class="text-red-700 mb-4">Не удалось загрузить заявки.</p>
      <UiButton variant="outline" size="sm" @click="refresh()">Повторить</UiButton>
    </UiCard>

    <template v-else>
      <div class="flex flex-wrap gap-2 mb-4" role="group" aria-label="Статус заявок">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          type="button"
          :aria-pressed="status === tab.value"
          :class="['pill-filter min-h-[44px]', status === tab.value ? 'pill-filter-active' : 'pill-filter-inactive']"
          @click="status = tab.value"
        >
          {{ tab.label }} ({{ tab.count }})
        </button>
      </div>

      <div class="grid gap-3 sm:grid-cols-[1fr_220px_200px] mb-4">
        <input v-model="search" type="search" aria-label="Поиск по заявкам" placeholder="Имя, телефон, email или текст" class="input-field" />
        <select v-model="dog" aria-label="Собака" class="select-field">
          <option value="">Все собаки</option>
          <option v-for="d in dogs" :key="d.slug" :value="d.slug">{{ d.name }} ({{ d.count }})</option>
        </select>
        <select v-model="sort" aria-label="Порядок" class="select-field">
          <option value="desc">Сначала новые</option>
          <option value="asc">Сначала старые</option>
        </select>
      </div>

      <div class="flex items-center justify-between gap-4 min-h-[32px] mb-3 text-sm">
        <p class="text-warm-600" aria-live="polite">Показано: {{ visible.length }} из {{ found.length }}</p>
        <button v-if="search || dog" type="button" class="font-medium text-primary-600 hover:text-primary-700" @click="resetFilters">
          Сбросить поиск и собаку
        </button>
      </div>

      <UiCard v-if="!found.length" class="text-center">
        <p class="font-semibold text-warm-900">{{ emptyText }}</p>
        <button v-if="search || dog" type="button" class="mt-3 text-sm font-medium text-primary-600 hover:text-primary-700" @click="resetFilters">Сбросить поиск и собаку</button>
        <button v-else-if="status !== 'all' && requests?.length" type="button" class="mt-3 text-sm font-medium text-primary-600 hover:text-primary-700" @click="status = 'all'">Показать все заявки</button>
      </UiCard>

      <ul v-else class="space-y-3">
        <li v-for="r in visible" :key="r.id">
          <UiCard :padding="false" class="p-4 sm:p-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <h2 class="text-lg font-semibold text-warm-900 break-words">{{ r.applicant_name }}</h2>
                <p class="text-sm text-warm-600">
                  <NuxtLink v-if="r.dog_slug" :to="`/animals/${r.dog_slug}`" target="_blank" class="font-medium text-primary-600 hover:underline">{{ r.dog_name }}</NuxtLink>
                  <template v-else>Анкета удалена</template>
                  · <time :datetime="r.created_at">{{ formatDate(r.created_at) }}</time>
                </p>
              </div>
              <select
                :value="r.status"
                :aria-label="`Статус заявки: ${r.applicant_name}`"
                :disabled="savingId === r.id"
                :class="['select-field !w-auto font-semibold', statusClasses[r.status]]"
                @change="setStatus(r, $event.target as HTMLSelectElement)"
              >
                <option v-for="(label, value) in statusLabels" :key="value" :value="value">{{ label }}</option>
              </select>
            </div>

            <template v-if="r.message">
              <p :class="['mt-3 text-sm text-warm-800 whitespace-pre-line break-words', !expanded.has(r.id) && isLong(r.message) ? 'line-clamp-3' : '']">{{ r.message }}</p>
              <button v-if="isLong(r.message) && !expanded.has(r.id)" type="button" class="mt-1 text-sm font-medium text-primary-600 hover:text-primary-700" @click="expanded.add(r.id)">Показать полностью</button>
            </template>

            <div class="mt-4 pt-4 border-t border-warm-100 flex flex-wrap items-center justify-between gap-3">
              <div class="min-w-0 text-sm">
                <p class="text-warm-900 break-words">
                  <span class="font-semibold">{{ r.phone }}</span><template v-if="r.email"> · {{ r.email }}</template>
                </p>
                <p class="text-warm-600">Просит связаться: {{ channelLabels[r.preferred_channel] ?? r.preferred_channel }}</p>
              </div>
              <div class="flex flex-wrap gap-2">
                <UiButton size="md" variant="ghost" @click="copyPhone(r.phone)">Копировать телефон</UiButton>
                <UiButton v-for="link in contactLinks(r)" :key="link.label" :href="link.href" :external="link.external" :variant="link.main ? 'primary' : 'outline'">{{ link.label }}</UiButton>
              </div>
            </div>
          </UiCard>
        </li>
      </ul>

      <div v-if="visible.length < found.length" class="mt-6 text-center">
        <UiButton variant="outline" @click="limit += PAGE">Показать ещё</UiButton>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { intlDigits, phoneMatches, telUrl } from '~/utils/phone'
import type { AdoptionRequest, RequestStatus } from '~/composables/useAdminRequests'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useHead({ title: 'Заявки — Админка', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const PAGE = 50
const toast = useToast()
const { adminFetch } = useAdminAuth()
const { data: requests, error, refresh } = await useAdminRequests()

const statusLabels: Record<RequestStatus, string> = { new: 'Новая', in_progress: 'В работе', done: 'Завершена' }
const statusClasses: Record<RequestStatus, string> = {
  new: '!bg-primary-50 !border-primary-300 !text-primary-800',
  in_progress: '!bg-amber-50 !border-amber-300 !text-amber-900',
  done: '!bg-warm-100 !border-warm-300 !text-warm-700'
}
const channelLabels: Record<string, string> = { phone: 'по телефону', whatsapp: 'в WhatsApp', telegram: 'в Telegram', email: 'по email' }

const status = ref<RequestStatus | 'all'>('new')
const search = ref('')
const dog = ref('')
const sort = ref<'desc' | 'asc'>('desc')
const limit = ref(PAGE)
const expanded = reactive(new Set<number>())
const savingId = ref<number | null>(null)

watch([status, search, dog, sort], () => { limit.value = PAGE })

const dogs = computed(() => {
  const map = new Map<string, { slug: string; name: string; count: number }>()
  for (const r of requests.value ?? []) {
    if (!r.dog_slug) continue
    const item = map.get(r.dog_slug) ?? { slug: r.dog_slug, name: r.dog_name!, count: 0 }
    item.count++
    map.set(r.dog_slug, item)
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'ru'))
})

// Everything but the status, so the numbers on the tabs follow the search
const matching = computed(() => {
  const term = search.value.trim().toLowerCase()
  return (requests.value ?? []).filter((r) =>
    (!dog.value || r.dog_slug === dog.value) &&
    (!term || phoneMatches(r.phone, term) ||
      [r.applicant_name, r.phone, r.email, r.message, r.dog_name].some((v) => v?.toLowerCase().includes(term)))
  )
})

const tabs = computed(() => {
  const count = (s: RequestStatus) => matching.value.filter((r) => r.status === s).length
  return [
    { value: 'new' as const, label: 'Новые', count: count('new') },
    { value: 'in_progress' as const, label: 'В работе', count: count('in_progress') },
    { value: 'done' as const, label: 'Завершённые', count: count('done') },
    { value: 'all' as const, label: 'Все', count: matching.value.length }
  ]
})

// The server sends the newest first
const found = computed(() => {
  const list = matching.value.filter((r) => status.value === 'all' || r.status === status.value)
  return sort.value === 'asc' ? list.reverse() : list
})
const visible = computed(() => found.value.slice(0, limit.value))

const emptyText = computed(() => {
  if (!requests.value?.length) return 'Заявок пока нет'
  if (search.value || dog.value) return 'По этим условиям ничего не найдено'
  return { new: 'Новых заявок нет, всё разобрано', in_progress: 'В работе ничего нет', done: 'Завершённых заявок нет', all: '' }[status.value]
})

function resetFilters() {
  search.value = ''
  dog.value = ''
}

async function setStatus(r: AdoptionRequest, select: HTMLSelectElement) {
  const next = select.value as RequestStatus
  savingId.value = r.id
  try {
    await adminFetch(`/api/admin/requests/${r.id}`, { method: 'PUT', body: { status: next } })
    requests.value = requests.value!.map((x) => (x.id === r.id ? { ...x, status: next } : x))
    toast.success(`${r.applicant_name}: ${statusLabels[next].toLowerCase()}`)
  } catch (e: any) {
    select.value = r.status
    toast.error(e.data?.message || 'Не удалось сменить статус')
  } finally {
    savingId.value = null
  }
}

/** The channel the person asked for comes last and highlighted, a call is always at hand */
function contactLinks(r: AdoptionRequest) {
  const tel = telUrl(r.phone)
  const digits = intlDigits(r.phone)
  const all = [
    { channel: 'phone', label: 'Позвонить', href: tel, external: false },
    { channel: 'whatsapp', label: 'WhatsApp', href: digits && `https://wa.me/${digits}`, external: true },
    { channel: 'telegram', label: 'Telegram', href: digits && `https://t.me/+${digits}`, external: true },
    { channel: 'email', label: 'Написать на email', href: r.email && `mailto:${r.email}`, external: false }
  ]
  return all
    .filter((l) => l.href && (l.channel === 'phone' || l.channel === 'email' || l.channel === r.preferred_channel))
    .map((l) => ({ label: l.label, href: l.href!, external: l.external, main: l.channel === r.preferred_channel }))
    .sort((a, b) => Number(a.main) - Number(b.main))
}

async function copyPhone(phone: string) {
  try {
    await navigator.clipboard.writeText(phone)
    toast.success('Телефон скопирован')
  } catch {
    toast.error('Не удалось скопировать')
  }
}

const isLong = (text: string) => text.length > 240 || text.split('\n').length > 3

const formatDate = (value: string) =>
  new Date(value).toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', dateStyle: 'long', timeStyle: 'short' })
</script>
