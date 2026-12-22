<template>
  <div class="min-h-screen bg-warm-50">
    <section class="bg-white border-b border-warm-100 py-12">
      <div class="container-custom">
        <nav class="flex items-center gap-2 text-sm text-warm-500 flex-wrap mb-4" aria-label="Хлебные крошки">
          <NuxtLink to="/" class="hover:text-primary-600">Главная</NuxtLink> /
          <NuxtLink to="/animals" class="hover:text-primary-600">Шнауцеры</NuxtLink> /
          <span class="text-warm-900 font-medium">{{ name }}</span>
        </nav>
        <h1 class="font-display font-bold text-4xl text-warm-900 leading-tight">Шнауцеры ищут дом: {{ name }}</h1>
        <p class="mt-3 text-warm-700 max-w-3xl">
          Анкет в этом регионе: {{ dogs.length }} ({{ breeds }}). Контакты куратора указаны в каждой анкете.
          Порядок пристройства описан на странице <NuxtLink to="/useful/adopt" class="text-primary-600 underline">«Взять шнауцера»</NuxtLink>.
        </p>
      </div>
    </section>

    <div class="container-custom py-8 md:py-10">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <DogCard v-for="(dog, index) in dogs" :key="dog.id" :dog="dog" :eager="index === 0" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Dog } from '~/types'
import { MIN_DOGS_TO_INDEX_CITY, SITE_URL, breedByType, cityMeta } from '~/utils/seo'

definePageMeta({ key: (route) => route.path })

const route = useRoute()
const slug = String(route.params.city)
const { data, error } = await useFetch<{ name: string; dogs: Dog[] }>(`/api/cities/${encodeURIComponent(slug)}`)
if (!data.value) throw createError({ statusCode: error.value?.statusCode || 404, statusMessage: 'Страница не найдена', fatal: true })

const name = computed(() => data.value!.name)
const dogs = computed(() => data.value!.dogs)
const breeds = computed(() => [...new Set(dogs.value.map((d) => breedByType(d.type)?.name.toLowerCase() ?? 'шнауцер'))].join(', '))

useSeo(() => ({
  ...cityMeta(name.value),
  noindex: dogs.value.length < MIN_DOGS_TO_INDEX_CITY,
  pageType: 'CollectionPage',
  crumbs: [
    { name: 'Главная', path: '/' },
    { name: 'Шнауцеры', path: '/animals' },
    { name: name.value, path: `/cities/${slug}` }
  ],
  nodes: [{ '@type': 'ItemList', itemListElement: dogs.value.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${SITE_URL}/animals/${d.slug}` })) }]
}))
</script>
