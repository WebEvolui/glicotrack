<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const router = useRouter()
const authStore = useAuthStore()

const name = ref('')
const email = ref('')
const password = ref('')

async function submit() {
  const ok = await authStore.register(email.value, password.value, name.value)
  if (ok) router.push({ name: 'dashboard' })
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-blue-50 px-4">
    <div class="w-full max-w-sm bg-white rounded-2xl shadow-md p-8 flex flex-col gap-5">
      <h1 class="text-2xl font-bold text-blue-600 text-center">{{ t('app.name') }}</h1>

      <form @submit.prevent="submit" class="flex flex-col gap-4">
        <div class="flex flex-col gap-1">
          <label class="text-sm text-gray-600">{{ t('auth.name') }}</label>
          <input
            v-model="name"
            type="text"
            required
            class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm text-gray-600">{{ t('auth.email') }}</label>
          <input
            v-model="email"
            type="email"
            required
            class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm text-gray-600">{{ t('auth.password') }}</label>
          <input
            v-model="password"
            type="password"
            required
            minlength="6"
            class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <p v-if="authStore.error" class="text-red-500 text-sm">{{ authStore.error }}</p>

        <button
          type="submit"
          :disabled="authStore.loading"
          class="bg-blue-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {{ authStore.loading ? '...' : t('auth.signUp') }}
        </button>
      </form>

      <p class="text-center text-sm text-gray-500">
        {{ t('auth.hasAccount') }}
        <RouterLink :to="{ name: 'login' }" class="text-blue-600 font-medium hover:underline">
          {{ t('auth.signIn') }}
        </RouterLink>
      </p>
    </div>
  </div>
</template>
