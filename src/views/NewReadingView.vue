<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useGlucoseStore } from '@/stores/glucose'
import { useSettingsStore } from '@/stores/settings'
import { useToast } from '@/composables/useToast'
import type { MomentType } from '@/types'

const { t } = useI18n()
const router = useRouter()
const glucoseStore = useGlucoseStore()
const settingsStore = useSettingsStore()
const toast = useToast()

const MOMENTS: MomentType[] = ['fasting', 'pre_meal', 'post_meal_1h', 'post_meal_2h', 'bedtime', 'random']

const value = ref<number | ''>('')
const moment = ref<MomentType>('fasting')

function toLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const measuredAt = ref(toLocalInput(new Date()))
const notes = ref('')

async function submit() {
  if (!value.value) return
  const v = Number(value.value)
  const ok = await glucoseStore.addReading({
    value_mgdl: v,
    moment: moment.value,
    measured_at: new Date(measuredAt.value).toISOString(),
    notes: notes.value || undefined,
  })
  if (!ok) return

  const { hypo_threshold, hyper_threshold } = settingsStore.settings
  if (v < hypo_threshold) {
    toast.add(t('alerts.hypo', { value: v, threshold: hypo_threshold }), 'critical', 0)
  } else if (v > hyper_threshold) {
    toast.add(t('alerts.hyper', { value: v, threshold: hyper_threshold }), 'warning')
  } else {
    toast.add(t('alerts.saved'), 'success')
  }

  router.push({ name: 'dashboard' })
}
</script>

<template>
  <div class="flex flex-col gap-6 p-4 pb-20 md:pb-4 max-w-lg mx-auto">
    <h1 class="text-xl font-bold text-gray-800">{{ t('newReading.title') }}</h1>

    <form @submit.prevent="submit" class="flex flex-col gap-4">
      <div class="flex flex-col gap-1">
        <label class="text-sm text-gray-600">{{ t('newReading.value') }}</label>
        <input
          v-model="value"
          type="number"
          min="1"
          max="1999"
          required
          class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm text-gray-600">{{ t('newReading.moment') }}</label>
        <select
          v-model="moment"
          class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option v-for="m in MOMENTS" :key="m" :value="m">
            {{ t(`newReading.moments.${m}`) }}
          </option>
        </select>
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm text-gray-600">{{ t('newReading.measuredAt') }}</label>
        <input
          v-model="measuredAt"
          type="datetime-local"
          required
          class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>

      <div class="flex flex-col gap-1">
        <label class="text-sm text-gray-600">{{ t('newReading.notes') }}</label>
        <textarea
          v-model="notes"
          rows="2"
          class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
        />
      </div>

      <p v-if="glucoseStore.error" class="text-red-500 text-sm">{{ glucoseStore.error }}</p>

      <button
        type="submit"
        :disabled="glucoseStore.loading"
        class="bg-blue-600 text-white rounded-lg py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {{ glucoseStore.loading ? '...' : t('newReading.save') }}
      </button>
    </form>
  </div>
</template>
