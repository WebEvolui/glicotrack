export type MomentType =
  | 'fasting'
  | 'pre_meal'
  | 'post_meal_1h'
  | 'post_meal_2h'
  | 'bedtime'
  | 'random'

export interface GlucoseReading {
  id: string
  user_id: string
  value_mgdl: number
  moment: MomentType
  measured_at: string // ISO datetime
  notes?: string
  created_at?: string
}

export interface UserSettings {
  user_id: string
  hypo_threshold: number      // default 70
  hyper_threshold: number     // default 180
  fasting_target_min: number  // default 70
  fasting_target_max: number  // default 99
  reminder_times: string[]    // e.g. ["08:00", "12:00", "18:00"]
}

export interface Profile {
  id: string
  name: string
  diabetes_type: 'DM1' | 'DM2' | 'pre' | null
  dob?: string // ISO date
  created_at?: string
}
