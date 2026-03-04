<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGlucoseStore } from '@/stores/glucose'
import { useSettingsStore } from '@/stores/settings'
import { useAuthStore } from '@/stores/auth'
import GlucoseCard from '@/components/common/GlucoseCard.vue'
import type { GlucoseReading } from '@/types'

const { t } = useI18n()
const glucoseStore = useGlucoseStore()
const settingsStore = useSettingsStore()
const authStore = useAuthStore()

onMounted(async () => {
  if (authStore.user) await settingsStore.fetchSettings(authStore.user.id)
  await glucoseStore.fetchReadings(90)
})

const stats = computed(() => {
  const readings = glucoseStore.readings
  if (!readings.length) return null
  const values = readings.map((r) => r.value_mgdl)
  return {
    count: readings.length,
    avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
    min: Math.min(...values),
    max: Math.max(...values),
  }
})

async function exportPDF() {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF()

  const { hypo_threshold, hyper_threshold } = settingsStore.settings
  const userName = authStore.user?.email ?? 'Paciente'
  const now = new Date()

  const statusLabel = (v: number) => {
    if (v < hypo_threshold) return t('status.low')
    if (v > hyper_threshold) return t('status.high')
    return t('status.normal')
  }

  const momentLabels: Record<string, string> = {
    fasting: t('newReading.moments.fasting'),
    pre_meal: t('newReading.moments.pre_meal'),
    post_meal_1h: t('newReading.moments.post_meal_1h'),
    post_meal_2h: t('newReading.moments.post_meal_2h'),
    bedtime: t('newReading.moments.bedtime'),
    random: t('newReading.moments.random'),
  }

  // ── Header ──────────────────────────────────────────
  doc.setFontSize(20)
  doc.setTextColor(37, 99, 235)
  doc.text(t('app.name'), 14, 18)

  doc.setFontSize(11)
  doc.setTextColor(80)
  doc.text(t('history.pdf.title'), 14, 26)
  doc.text(`${t('history.pdf.user')}: ${userName}`, 14, 32)
  doc.text(`${t('history.pdf.generatedAt')}: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, 14, 38)

  // ── Stats ────────────────────────────────────────────
  if (stats.value) {
    doc.setFontSize(10)
    doc.setTextColor(100)
    const s = stats.value
    doc.text(
      `${t('history.total')}: ${glucoseStore.readings.length}  |  ${t('history.average')}: ${s.avg} mg/dL  |  ${t('history.minimum')}: ${s.min}  |  ${t('history.maximum')}: ${s.max}`,
      14,
      48,
    )
  }

  // ── Table header ─────────────────────────────────────
  let y = 58
  doc.setFontSize(9)
  doc.setFillColor(37, 99, 235)
  doc.setTextColor(255)
  doc.rect(14, y, 182, 7, 'F')
  doc.text(t('history.pdf.dateTime'), 16, y + 5)
  doc.text(t('history.pdf.moment'), 70, y + 5)
  doc.text(t('history.pdf.glucose'), 120, y + 5)
  doc.text(t('history.pdf.status'), 170, y + 5)

  y += 9

  // ── Rows ─────────────────────────────────────────────
  const readings = [...glucoseStore.readings].sort(
    (a, b) => new Date(b.measured_at).getTime() - new Date(a.measured_at).getTime(),
  )

  readings.forEach((r: GlucoseReading, i: number) => {
    if (y > 275) {
      doc.addPage()
      y = 20
    }

    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252)
    } else {
      doc.setFillColor(255, 255, 255)
    }
    doc.rect(14, y - 1, 182, 7, 'F')

    const status = statusLabel(r.value_mgdl)
    const statusColor: [number, number, number] =
      status === 'Baixo' ? [239, 68, 68] : status === 'Alto' ? [249, 115, 22] : [34, 197, 94]

    doc.setTextColor(60)
    doc.text(new Date(r.measured_at).toLocaleString('pt-BR'), 16, y + 4)
    doc.text(momentLabels[r.moment] ?? r.moment, 70, y + 4)
    doc.text(String(r.value_mgdl), 130, y + 4)

    doc.setTextColor(...statusColor)
    doc.text(status, 170, y + 4)

    y += 8
  })

  doc.save(`glicotrack-${now.toISOString().slice(0, 10)}.pdf`)
}
</script>

<template>
  <div class="flex flex-col gap-4 p-4 pb-20 md:pb-6">
    <!-- Header row -->
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold text-gray-800">{{ t('history.title') }}</h1>
      <button
        v-if="glucoseStore.readings.length"
        @click="exportPDF"
        class="flex items-center gap-1.5 bg-blue-600 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
      >
        <span>⬇</span> {{ t('history.exportPdf') }}
      </button>
    </div>

    <!-- Stats bar -->
    <div v-if="stats" class="grid grid-cols-4 gap-2">
      <div
        v-for="(label, key) in { count: t('history.total'), avg: t('history.average'), min: t('history.minimum'), max: t('history.maximum') }"
        :key="key"
        class="bg-white rounded-xl border border-gray-100 shadow-sm p-3 text-center"
      >
        <div class="text-lg font-bold text-gray-900">
          {{ stats[key as keyof typeof stats] }}
          <span v-if="key !== 'count'" class="text-xs font-normal text-gray-400">mg/dL</span>
        </div>
        <div class="text-xs text-gray-400">{{ label }}</div>
      </div>
    </div>

    <!-- Readings list -->
    <div v-if="glucoseStore.loading" class="text-sm text-gray-400">{{ t('history.loading') }}</div>
    <div v-else-if="!glucoseStore.readings.length" class="text-sm text-gray-400">
      {{ t('history.noReadings') }}
    </div>
    <div v-else class="flex flex-col gap-2">
      <GlucoseCard
        v-for="reading in glucoseStore.readings"
        :key="reading.id"
        :reading="reading"
      />
    </div>
  </div>
</template>
