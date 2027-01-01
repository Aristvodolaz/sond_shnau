<template>
  <div class="container-custom py-8 space-y-6">
    <div class="flex items-center justify-between gap-4 flex-wrap">
      <h1 class="text-2xl font-display font-semibold text-warm-900">SEO страниц</h1>
      <UiButton to="/fond-office" variant="outline" size="sm">Назад</UiButton>
    </div>
    <p class="text-sm text-warm-600">Пустое поле означает автоматическое значение из данных сайта. Изменения анкет ваши тексты не перезаписывают.</p>

    <label class="block text-sm font-semibold text-warm-700">
      Страница
      <select v-model="selected" class="mt-1 w-full rounded-xl border-2 border-warm-200 p-2">
        <option v-for="p in pages ?? []" :key="p.path" :value="p.path">{{ warnings(p).length ? '⚠ ' : '' }}{{ p.override ? '✎ ' : '' }}{{ p.title }} ({{ p.path }})</option>
      </select>
    </label>

    <template v-if="current">
      <ul v-if="warnings(current).length" class="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
        <li v-for="w in warnings(current)" :key="w">{{ w }}</li>
      </ul>

      <form class="space-y-4" @submit.prevent="save">
        <label v-for="f in fields" :key="f.key" class="block text-sm font-semibold text-warm-700">
          {{ f.label }}
          <input v-model="form[f.key]" :placeholder="f.auto" class="mt-1 w-full rounded-xl border-2 border-warm-200 p-2 font-normal" />
        </label>
        <label class="flex items-center gap-2 text-sm font-semibold text-warm-700">
          <input v-model="form.noindex" type="checkbox" /> Не индексировать страницу
        </label>
        <p class="text-xs text-warm-500">Адрес анкеты или новости (slug) меняется в форме самой записи.</p>
        <UiButton type="submit" variant="primary">{{ saving ? 'Сохранение…' : 'Сохранить' }}</UiButton>
      </form>

      <div class="grid gap-6 md:grid-cols-2">
        <div class="bg-white rounded-xl border border-warm-200 p-4">
          <p class="text-xs text-warm-400 mb-2">Как в поиске (примерно)</p>
          <p class="text-xs text-warm-500 truncate">{{ SITE_URL + current.path }}</p>
          <p class="text-lg text-blue-800 truncate">{{ preview.title }} — {{ SITE_NAME }}</p>
          <p class="text-sm text-warm-700 line-clamp-2">{{ preview.description }}</p>
        </div>
        <div class="bg-white rounded-xl border border-warm-200 p-4">
          <p class="text-xs text-warm-400 mb-2">Как в соцсетях (примерно)</p>
          <img v-if="form.og_image" :src="resolveMediaUrl(form.og_image)" alt="" class="w-full aspect-video object-cover rounded-lg mb-2" />
          <p v-else class="text-xs text-warm-500 mb-2">Картинка берётся из записи (фото собаки, обложка новости) или логотип.</p>
          <p class="font-semibold text-warm-900">{{ form.og_title || preview.title }}</p>
          <p class="text-sm text-warm-600 line-clamp-2">{{ form.og_description || preview.description }}</p>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { SITE_NAME, SITE_URL } from '~/utils/seo'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useHead({ title: 'SEO — Админка', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const toast = useToast()
const { adminFetch } = useAdminAuth()
const { resolveMediaUrl } = useMediaUrl()

const { data: pages } = await useFetch<any[]>('/api/admin/seo')

const selected = ref(pages.value?.[0]?.path ?? '/')
const current = computed(() => pages.value?.find((p) => p.path === selected.value))
const saving = ref(false)
const KEYS = ['title', 'description', 'og_title', 'og_description', 'og_image', 'canonical'] as const
const form = reactive<Record<string, any>>({ noindex: false })

watch(selected, () => {
  const o = current.value?.override
  for (const k of KEYS) form[k] = o?.[k] ?? ''
  form.noindex = Boolean(o?.noindex)
}, { immediate: true })

const preview = computed(() => ({
  title: form.title || current.value?.title,
  description: form.description || current.value?.description
}))

const fields = computed(() => [
  { key: 'title', label: 'SEO Title', auto: current.value?.title },
  { key: 'description', label: 'SEO Description', auto: current.value?.description },
  { key: 'og_title', label: 'OG Title', auto: preview.value.title },
  { key: 'og_description', label: 'OG Description', auto: preview.value.description },
  { key: 'og_image', label: 'OG Image (URL фото)', auto: 'фото записи или логотип' },
  { key: 'canonical', label: 'Canonical URL', auto: SITE_URL + current.value?.path }
])

const effective = (p: any, key: 'title' | 'description') => p.override?.[key] || p[key]
const counts = computed(() => {
  const map = new Map<string, number>()
  for (const p of pages.value ?? []) {
    for (const key of ['title', 'description'] as const) {
      const id = `${key}:${effective(p, key)}`
      map.set(id, (map.get(id) ?? 0) + 1)
    }
  }
  return map
})

function warnings(p: any): string[] {
  const out: string[] = []
  if (!effective(p, 'title')) out.push('Нет title')
  if (!effective(p, 'description')) out.push('Нет description')
  if (counts.value.get(`title:${effective(p, 'title')}`)! > 1) out.push('Такой же title есть у другой страницы')
  if (counts.value.get(`description:${effective(p, 'description')}`)! > 1) out.push('Такой же description есть у другой страницы')
  return out
}

async function save() {
  saving.value = true
  try {
    const res = await adminFetch('/api/admin/seo', { method: 'PUT', body: { path: selected.value, ...form } })
    current.value!.override = res.override
    toast.success('Сохранено')
  } catch (error: any) {
    toast.error(error.data?.message || 'Ошибка сохранения')
  } finally {
    saving.value = false
  }
}
</script>
