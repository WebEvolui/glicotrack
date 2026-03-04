<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const { t } = useI18n()
const authStore = useAuthStore()
const router = useRouter()

async function handleLogout() {
  await authStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm">
    <span class="text-xl font-bold text-blue-600">{{ t('app.name') }}</span>
    <button
      v-if="authStore.user"
      @click="handleLogout"
      class="text-sm text-gray-500 hover:text-red-500 transition-colors"
    >
      {{ t('auth.logout') }}
    </button>
  </header>
</template>
