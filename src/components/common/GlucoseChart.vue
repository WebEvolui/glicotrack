<script setup lang="ts">
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
  type ChartData,
} from 'chart.js'
import type { GlucoseReading } from '@/types'
import { useSettingsStore } from '@/stores/settings'
import { useI18n } from 'vue-i18n'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

const { t } = useI18n()

const props = defineProps<{ readings: GlucoseReading[] }>()
const settingsStore = useSettingsStore()

const sorted = computed(() =>
  [...props.readings].sort(
    (a, b) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime(),
  ),
)

const chartData = computed<ChartData<'line'>>(() => {
  const { hypo_threshold, hyper_threshold } = settingsStore.settings

  return {
    labels: sorted.value.map((r) =>
      new Date(r.measured_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    ),
    datasets: [
      {
        label: t('chart.label'),
        data: sorted.value.map((r) => r.value_mgdl),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37,99,235,0.08)',
        pointBackgroundColor: sorted.value.map((r) => {
          if (r.value_mgdl < hypo_threshold) return '#ef4444'
          if (r.value_mgdl > hyper_threshold) return '#f97316'
          return '#22c55e'
        }),
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.3,
        fill: true,
      },
    ],
  }
})

const chartOptions = computed<ChartOptions<'line'>>(() => {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.parsed.y} mg/dL`,
        },
      },
    },
    scales: {
      y: {
        suggestedMin: 40,
        suggestedMax: 250,
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: { font: { size: 11 } },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
    },
  }
})
</script>

<template>
  <div class="h-52">
    <Line v-if="sorted.length" :data="chartData" :options="chartOptions" />
    <div v-else class="h-full flex items-center justify-center text-sm text-gray-400">
      {{ t('dashboard.noChartData') }}
    </div>
  </div>
</template>
