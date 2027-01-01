<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-3xl font-display font-semibold text-warm-900">
        Контакты сайта
      </h1>
      <UiButton @click="save" variant="primary" :disabled="saving">
        <svg v-if="saving" class="w-5 h-5 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        <svg v-else class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        Сохранить
      </UiButton>
    </div>

    <div class="space-y-6">

      <!-- Phones -->
      <UiCard>
        <h2 class="text-lg font-semibold text-warm-900 mb-4">Телефоны</h2>

        <div class="space-y-3 mb-4">
          <div
            v-for="(phone, index) in form.phones"
            :key="index"
            class="flex items-center gap-3"
          >
            <input
              v-model="phone.number"
              type="text"
              placeholder="+7 900 000 0000"
              class="flex-1 px-4 py-2 border border-warm-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <input
              v-model="phone.name"
              type="text"
              placeholder="Имя"
              class="w-36 px-4 py-2 border border-warm-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button
              @click="removePhone(index)"
              class="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Удалить"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <button
          @click="addPhone"
          class="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Добавить телефон
        </button>

        <div class="mt-4">
          <label class="block text-sm font-medium text-warm-700 mb-1">Время работы</label>
          <input
            v-model="form.hours"
            type="text"
            placeholder="10:00–20:00 МСК"
            class="w-full max-w-xs px-4 py-2 border border-warm-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </UiCard>

      <!-- Email -->
      <UiCard>
        <h2 class="text-lg font-semibold text-warm-900 mb-4">Email</h2>
        <input
          v-model="form.email"
          type="email"
          placeholder="example@mail.ru"
          class="w-full max-w-sm px-4 py-2 border border-warm-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </UiCard>

      <!-- Preview -->
      <UiCard>
        <h2 class="text-lg font-semibold text-warm-900 mb-3">Предпросмотр</h2>
        <div class="space-y-1.5">
          <div v-for="phone in form.phones" :key="phone.number" class="flex items-center gap-3">
            <span class="font-semibold text-warm-900">{{ phone.number }}</span>
            <span class="text-xs text-warm-400 bg-warm-50 px-2 py-0.5 rounded-full border border-warm-100">{{ phone.name }}</span>
          </div>
          <p class="text-sm text-warm-500 mt-2">{{ form.email }}</p>
          <p class="text-xs text-warm-400">{{ form.hours }}</p>
        </div>
      </UiCard>

    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth'
})

useHead({ title: 'Контакты — Админка' })

const toast = useToast()
const { adminFetch } = useAdminAuth()
const saving = ref(false)

const form = reactive({
  phones: [] as { number: string; name: string }[],
  email: '',
  hours: ''
})

const { data: contacts } = await useFetch('/api/admin/contacts')

watchEffect(() => {
  if (contacts.value) {
    form.phones = contacts.value.phones?.map((p: any) => ({ ...p })) ?? []
    form.email = contacts.value.email ?? ''
    form.hours = contacts.value.hours ?? ''
  }
})

const addPhone = () => {
  form.phones.push({ number: '', name: '' })
}

const removePhone = (index: number) => {
  form.phones.splice(index, 1)
}

const save = async () => {
  saving.value = true
  try {
    await adminFetch('/api/admin/contacts', {
      method: 'PUT',
      body: { phones: form.phones, email: form.email, hours: form.hours }
    })
    toast.success('Контакты сохранены')
  } catch (error: any) {
    toast.error(error.data?.message || 'Ошибка сохранения')
  } finally {
    saving.value = false
  }
}
</script>
