<script setup lang="ts">
import type { GlucoseReading } from '@/types'
import AlertBadge from './AlertBadge.vue'
import { useI18n } from 'vue-i18n'

defineProps<{ reading: GlucoseReading }>()
const { t } = useI18n()
</script>

<template>
  <div class="flex items-center justify-between rounded-xl bg-white shadow-sm px-4 py-3 border border-gray-100">
    <div class="flex flex-col gap-0.5">
      <span class="text-2xl font-bold text-gray-900">{{ reading.value_mgdl }} <span class="text-sm font-normal text-gray-400">mg/dL</span></span>
      <span class="text-xs text-gray-500">{{ t(`newReading.moments.${reading.moment}`) }}</span>
      <span v-if="reading.notes" class="text-xs text-gray-400 italic">{{ reading.notes }}</span>
    </div>
    <div class="flex flex-col items-end gap-1">
      <AlertBadge :value="reading.value_mgdl" />
      <span class="text-xs text-gray-400">{{ new Date(reading.measured_at).toLocaleString('pt-BR') }}</span>
    </div>
  </div>
</template>
