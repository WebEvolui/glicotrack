<script setup lang="ts">
import { computed } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ value: number }>()
const { t } = useI18n()
const settingsStore = useSettingsStore()

const status = computed(() => {
  const { hypo_threshold, hyper_threshold } = settingsStore.settings
  if (props.value < hypo_threshold) return 'low'
  if (props.value > hyper_threshold) return 'high'
  return 'normal'
})

const classes = computed(() => ({
  low: 'bg-red-100 text-red-700 border-red-300',
  normal: 'bg-green-100 text-green-700 border-green-300',
  high: 'bg-orange-100 text-orange-700 border-orange-300',
}[status.value]))
</script>

<template>
  <span
    class="inline-block border rounded-full px-2 py-0.5 text-xs font-medium"
    :class="classes"
  >
    {{ t(`status.${status}`) }}
  </span>
</template>
