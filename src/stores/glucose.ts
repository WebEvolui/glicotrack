import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { GlucoseReading, MomentType } from '@/types'
import { supabase } from '@/lib/supabase'

export const useGlucoseStore = defineStore('glucose', () => {
  const readings = ref<GlucoseReading[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchReadings(limitDays = 30) {
    loading.value = true
    error.value = null
    const since = new Date()
    since.setDate(since.getDate() - limitDays)

    const { data, error: err } = await supabase
      .from('glucose_readings')
      .select('*')
      .gte('measured_at', since.toISOString())
      .order('measured_at', { ascending: false })

    loading.value = false
    if (err) { error.value = err.message; return }
    readings.value = data as GlucoseReading[]
  }

  async function addReading(payload: {
    value_mgdl: number
    moment: MomentType
    measured_at: string
    notes?: string
  }) {
    loading.value = true
    error.value = null
    const { data: { user } } = await supabase.auth.getUser()
    const { data, error: err } = await supabase
      .from('glucose_readings')
      .insert({ ...payload, user_id: user!.id })
      .select()
      .single()

    loading.value = false
    if (err) { error.value = err.message; return null }
    readings.value.unshift(data as GlucoseReading)
    return data as GlucoseReading
  }

  async function deleteReading(id: string) {
    const { error: err } = await supabase
      .from('glucose_readings')
      .delete()
      .eq('id', id)

    if (err) { error.value = err.message; return false }
    readings.value = readings.value.filter(r => r.id !== id)
    return true
  }

  return { readings, loading, error, fetchReadings, addReading, deleteReading }
})
