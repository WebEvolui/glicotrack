<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '@/stores/settings'
import { useAuthStore } from '@/stores/auth'

const { t, locale } = useI18n()
const settingsStore = useSettingsStore()
const authStore = useAuthStore()

const hypo = ref(70)
const hyper = ref(180)
const fastingMin = ref(70)
const fastingMax = ref(99)

onMounted(async () => {
  if (authStore.user) {
    await settingsStore.fetchSettings(authStore.user.id)
    const s = settingsStore.settings
    hypo.value = s.hypo_threshold
    hyper.value = s.hyper_threshold
    fastingMin.value = s.fasting_target_min
    fastingMax.value = s.fasting_target_max
  }
})

async function save() {
  if (!authStore.user) return
  await settingsStore.saveSettings(authStore.user.id, {
    hypo_threshold: hypo.value,
    hyper_threshold: hyper.value,
    fasting_target_min: fastingMin.value,
    fasting_target_max: fastingMax.value,
  })
}
</script>

<template>
  <div class="flex flex-col gap-6 p-4 pb-20 md:pb-4 max-w-lg mx-auto">
    <h1 class="text-xl font-bold text-gray-800">{{ t('settings.title') }}</h1>

    <form @submit.prevent="save" class="flex flex-col gap-6">
      <!-- Thresholds -->
      <section class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3">
        <h2 class="text-sm font-semibold text-gray-600">{{ t('settings.thresholds') }}</h2>

        <div class="flex items-center justify-between">
          <label class="text-sm text-gray-600">{{ t('settings.hypo') }}</label>
          <input
            v-model.number="hypo"
            type="number"
            min="40"
            max="100"
            class="w-20 border border-gray-300 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <div class="flex items-center justify-between">
          <label class="text-sm text-gray-600">{{ t('settings.hyper') }}</label>
          <input
            v-model.number="hyper"
            type="number"
            min="100"
            max="400"
            class="w-20 border border-gray-300 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <div class="flex items-center justify-between">
          <label class="text-sm text-gray-600">{{ t('settings.fastingTarget') }} — {{ t('settings.fastingMin') }}</label>
          <input
            v-model.number="fastingMin"
            type="number"
            min="40"
            max="200"
            class="w-20 border border-gray-300 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <div class="flex items-center justify-between">
          <label class="text-sm text-gray-600">{{ t('settings.fastingTarget') }} — {{ t('settings.fastingMax') }}</label>
          <input
            v-model.number="fastingMax"
            type="number"
            min="40"
            max="200"
            class="w-20 border border-gray-300 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
      </section>

      <!-- Language -->
      <section class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3">
        <h2 class="text-sm font-semibold text-gray-600">{{ t('settings.language') }}</h2>
        <div class="flex gap-3">
          <button
            type="button"
            @click="locale = 'pt-BR'"
            class="flex-1 py-2 rounded-lg border text-sm transition-colors"
            :class="locale === 'pt-BR' ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600'"
          >
            {{ t('settings.langPt') }}
          </button>
          <button
            type="button"
            @click="locale = 'en-US'"
            class="flex-1 py-2 rounded-lg border text-sm transition-colors"
            :class="locale === 'en-US' ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-600'"
          >
            {{ t('settings.langEn') }}
          </button>
        </div>
      </section>

      <p v-if="settingsStore.error" class="text-red-500 text-sm">{{ settingsStore.error }}</p>

      <button
        type="submit"
        :disabled="settingsStore.loading"
        class="bg-blue-600 text-white rounded-lg py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {{ settingsStore.loading ? '...' : t('settings.save') }}
      </button>
    </form>
  </div>
</template>
