<template>
  <div class="min-h-screen bg-warm-50">
    <!-- Admin Header -->
    <header class="bg-white border-b border-warm-200 sticky top-0 z-50">
      <div class="container-custom py-4">
        <div class="flex flex-wrap items-center justify-between gap-y-3">
          <!-- On narrow screens the menu takes its own scrollable row -->
          <div class="contents lg:flex lg:items-center lg:space-x-8">
            <h1 class="text-xl font-display font-semibold text-warm-900">
              📊 Панель управления
            </h1>
            <nav class="order-last w-full lg:w-auto flex space-x-1 overflow-x-auto whitespace-nowrap" aria-label="Разделы админки">
              <NuxtLink
                to="/fond-office"
                class="px-4 py-2 rounded-lg text-warm-700 hover:bg-warm-100 transition-colors"
                active-class="bg-primary-100 text-primary-700"
              >
                Собаки
              </NuxtLink>
              <NuxtLink
                to="/fond-office/requests"
                class="px-4 py-2 rounded-lg text-warm-700 hover:bg-warm-100 transition-colors"
                active-class="bg-primary-100 text-primary-700"
              >
                Заявки
                <span v-if="newRequests" class="ml-1 px-2 py-0.5 rounded-full bg-primary-700 text-white text-xs font-semibold"><span class="sr-only">новых: </span>{{ newRequests }}</span>
              </NuxtLink>
              <NuxtLink
                to="/fond-office/news"
                class="px-4 py-2 rounded-lg text-warm-700 hover:bg-warm-100 transition-colors"
                active-class="bg-primary-100 text-primary-700"
              >
                Новости
              </NuxtLink>
              <NuxtLink
                to="/fond-office/adopted"
                class="px-4 py-2 rounded-lg text-warm-700 hover:bg-warm-100 transition-colors"
                active-class="bg-primary-100 text-primary-700"
              >
                Шнауцеры дома
              </NuxtLink>
              <NuxtLink
                to="/fond-office/contacts"
                class="px-4 py-2 rounded-lg text-warm-700 hover:bg-warm-100 transition-colors"
                active-class="bg-primary-100 text-primary-700"
              >
                Контакты
              </NuxtLink>
              <NuxtLink
                to="/fond-office/seo"
                class="px-4 py-2 rounded-lg text-warm-700 hover:bg-warm-100 transition-colors"
                active-class="bg-primary-100 text-primary-700"
              >
                SEO
              </NuxtLink>
            </nav>
          </div>
          <div class="flex items-center space-x-4">
            <NuxtLink
              to="/"
              target="_blank"
              class="text-sm text-warm-600 hover:text-primary-500 transition-colors flex items-center"
            >
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              На сайт
            </NuxtLink>
            <button
              @click="logout"
              class="text-sm text-warm-600 hover:text-red-600 transition-colors"
            >
              Выйти
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Content -->
    <main class="container-custom py-8">
      <slot />
    </main>

    <!-- Toast Notifications -->
    <ToastContainer />
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const { data: requests } = useAdminRequests()
const newRequests = computed(() => requests.value?.filter((r) => r.status === 'new').length)

const logout = async () => {
  await $fetch('/api/admin/logout', { method: 'POST' })
  router.push('/fond-office/login')
}
</script>
