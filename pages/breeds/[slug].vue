<template>
  <div class="min-h-screen bg-warm-50">
    <section class="bg-white border-b border-warm-100 py-12">
      <div class="container-custom">
        <nav class="flex items-center gap-2 text-sm text-warm-500 flex-wrap mb-4" aria-label="Хлебные крошки">
          <NuxtLink to="/" class="hover:text-primary-600">Главная</NuxtLink> /
          <NuxtLink to="/animals" class="hover:text-primary-600">Шнауцеры</NuxtLink> /
          <span class="text-warm-900 font-medium">{{ breed.plural }}</span>
        </nav>
        <h1 class="font-display font-bold text-4xl text-warm-900 leading-tight">{{ breed.plural }} в добрые руки</h1>
        <p class="mt-3 text-warm-700 max-w-3xl">
          {{ intro }} Как взять собаку, описано на странице
          <NuxtLink to="/useful/adopt" class="text-primary-600 underline">«Взять шнауцера»</NuxtLink>.
        </p>
      </div>
    </section>

    <div class="container-custom py-8 md:py-10">
      <div v-if="dogs.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <DogCard v-for="(dog, index) in dogs" :key="dog.id" :dog="dog" :eager="index === 0" />
      </div>
      <p v-else class="text-warm-500">
        Сейчас анкет этой породы нет. <NuxtLink to="/animals" class="text-primary-600 underline">Посмотрите всех шнауцеров</NuxtLink>.
      </p>
      <nav class="mt-10 flex flex-wrap gap-2 text-sm" aria-label="Другие породы">
        <NuxtLink v-for="b in BREEDS.filter((x) => x.slug !== breed.slug)" :key="b.slug" :to="`/breeds/${b.slug}`" class="px-3 py-1.5 bg-primary-50 text-primary-700 rounded-full font-semibold border border-primary-200 hover:bg-primary-100">
          {{ b.plural }}
        </NuxtLink>
      </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AnimalListResponse } from '~/types'
import { BREEDS, SITE_URL, breedMeta } from '~/utils/seo'

definePageMeta({ key: (route) => route.path })

const route = useRoute()
const found = BREEDS.find((b) => b.slug === route.params.slug)
if (!found) throw createError({ statusCode: 404, statusMessage: 'Страница не найдена', fatal: true })
const breed = found

const { data } = await useFetch<AnimalListResponse>('/api/animals', { query: { type: breed.type, pageSize: '48' } })
// A dog on trial already lives with a family
const dogs = computed(() => (data.value?.items ?? []).filter((d) => d.status !== 'trial'))

const intro = computed(() =>
  dogs.value.length
    ? `В каталоге фонда сейчас анкет: ${dogs.value.length}. Города: ${[...new Set(dogs.value.map((d) => d.city))].join('; ')}.`
    : ''
)

useSeo(() => ({
  ...breedMeta(breed),
  noindex: !dogs.value.length,
  pageType: 'CollectionPage',
  crumbs: [
    { name: 'Главная', path: '/' },
    { name: 'Шнауцеры', path: '/animals' },
    { name: breed.plural, path: `/breeds/${breed.slug}` }
  ],
  nodes: [{ '@type': 'ItemList', itemListElement: dogs.value.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${SITE_URL}/animals/${d.slug}` })) }]
}))
</script>
