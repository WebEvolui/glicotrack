import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserSettings } from '@/types'
import { supabase } from '@/lib/supabase'

const DEFAULTS: Omit<UserSettings, 'user_id'> = {
  hypo_threshold: 70,
  hyper_threshold: 180,
  fasting_target_min: 70,
  fasting_target_max: 99,
  reminder_times: [],
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<UserSettings>({ user_id: '', ...DEFAULTS })
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchSettings(userId: string) {
    loading.value = true
    error.value = null
    const { data, error: err } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .single()

    loading.value = false
    if (err) { error.value = err.message; return }
    settings.value = data as UserSettings
  }

  async function saveSettings(userId: string, patch: Partial<Omit<UserSettings, 'user_id'>>) {
    loading.value = true
    error.value = null
    const { data, error: err } = await supabase
      .from('user_settings')
      .upsert({ ...settings.value, ...patch, user_id: userId, updated_at: new Date().toISOString() })
      .select()
      .single()

    loading.value = false
    if (err) { error.value = err.message; return false }
    settings.value = data as UserSettings
    return true
  }

  return { settings, loading, error, fetchSettings, saveSettings }
})
