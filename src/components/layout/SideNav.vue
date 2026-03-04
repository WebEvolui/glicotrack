<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

const { t } = useI18n()
const route = useRoute()

const links = [
  { name: 'dashboard',   icon: '🏠', label: 'nav.dashboard' },
  { name: 'history',     icon: '📋', label: 'nav.history' },
  { name: 'new-reading', icon: '➕', label: 'nav.new' },
  { name: 'settings',   icon: '⚙️', label: 'nav.settings' },
]
</script>

<template>
  <aside class="hidden md:flex flex-col w-56 bg-white border-r border-gray-100 min-h-screen py-6 px-3 gap-1">
    <span class="text-xl font-bold text-blue-600 px-3 mb-4">{{ t('app.name') }}</span>
    <RouterLink
      v-for="link in links"
      :key="link.name"
      :to="{ name: link.name }"
      class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
      :class="route.name === link.name
        ? 'bg-blue-50 text-blue-600 font-medium'
        : 'text-gray-600 hover:bg-gray-50'"
    >
      <span class="text-base">{{ link.icon }}</span>
      <span>{{ t(link.label) }}</span>
    </RouterLink>
  </aside>
</template>
