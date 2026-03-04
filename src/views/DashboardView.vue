<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGlucoseStore } from '@/stores/glucose'
import { useSettingsStore } from '@/stores/settings'
import { useAuthStore } from '@/stores/auth'
import GlucoseCard from '@/components/common/GlucoseCard.vue'
import GlucoseChart from '@/components/common/GlucoseChart.vue'
import AlertBadge from '@/components/common/AlertBadge.vue'

const { t } = useI18n()
const glucoseStore = useGlucoseStore()
const settingsStore = useSettingsStore()
const authStore = useAuthStore()

onMounted(async () => {
  if (authStore.user) await settingsStore.fetchSettings(authStore.user.id)
  await glucoseStore.fetchReadings(7)
})

const lastReading = computed(() => glucoseStore.readings[0] ?? null)

const average7d = computed(() => {
  if (!glucoseStore.readings.length) return null
  const sum = glucoseStore.readings.reduce((acc, r) => acc + r.value_mgdl, 0)
  return Math.round(sum / glucoseStore.readings.length)
})
</script>

<template>
  <div class="flex flex-col gap-6 p-4 pb-20 md:pb-6">
    <h1 class="text-xl font-bold text-gray-800">{{ t('dashboard.title') }}</h1>

    <!-- Summary cards -->
    <div class="grid grid-cols-2 gap-3">
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-1">
        <span class="text-xs text-gray-400 uppercase tracking-wide">{{ t('dashboard.lastReading') }}</span>
        <div v-if="lastReading" class="flex flex-col gap-1">
          <span class="text-3xl font-bold text-gray-900">
            {{ lastReading.value_mgdl }}
            <span class="text-sm font-normal text-gray-400">mg/dL</span>
          </span>
          <AlertBadge :value="lastReading.value_mgdl" />
        </div>
        <span v-else class="text-sm text-gray-400">—</span>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-1">
        <span class="text-xs text-gray-400 uppercase tracking-wide">{{ t('dashboard.average') }}</span>
        <div v-if="average7d" class="flex flex-col gap-1">
          <span class="text-3xl font-bold text-gray-900">
            {{ average7d }}
            <span class="text-sm font-normal text-gray-400">mg/dL</span>
          </span>
          <AlertBadge :value="average7d" />
        </div>
        <span v-else class="text-sm text-gray-400">—</span>
      </div>
    </div>

    <!-- Chart -->
    <div class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3">
      <span class="text-sm font-semibold text-gray-600">{{ t('dashboard.last7days') }}</span>
      <div v-if="glucoseStore.loading" class="h-52 flex items-center justify-center text-sm text-gray-400">
        {{ t('dashboard.loading') }}
      </div>
      <GlucoseChart v-else :readings="glucoseStore.readings" />

      <!-- Legend -->
      <div class="flex gap-4 justify-center text-xs text-gray-500">
        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span> {{ t('status.low') }}</span>
        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-green-500 inline-block"></span> {{ t('status.normal') }}</span>
        <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span> {{ t('status.high') }}</span>
      </div>
    </div>

    <!-- Recent readings -->
    <div class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold text-gray-600 uppercase tracking-wide">{{ t('dashboard.recentReadings') }}</h2>
      <p v-if="!glucoseStore.loading && !glucoseStore.readings.length" class="text-sm text-gray-400">
        {{ t('dashboard.noReadings') }}
      </p>
      <GlucoseCard
        v-for="reading in glucoseStore.readings.slice(0, 5)"
        :key="reading.id"
        :reading="reading"
      />
    </div>
  </div>
</template>
