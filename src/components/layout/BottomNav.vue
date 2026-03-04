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
  <nav class="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 flex md:hidden">
    <RouterLink
      v-for="link in links"
      :key="link.name"
      :to="{ name: link.name }"
      class="flex flex-1 flex-col items-center py-2 text-xs gap-0.5 transition-colors"
      :class="route.name === link.name ? 'text-blue-600' : 'text-gray-500'"
    >
      <span class="text-xl leading-none">{{ link.icon }}</span>
      <span>{{ t(link.label) }}</span>
    </RouterLink>
  </nav>
</template>
