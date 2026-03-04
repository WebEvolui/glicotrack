import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const session = ref<Session | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function init() {
    const { data } = await supabase.auth.getSession()
    session.value = data.session
    user.value = data.session?.user ?? null

    supabase.auth.onAuthStateChange((_event, newSession) => {
      session.value = newSession
      user.value = newSession?.user ?? null
    })
  }

  async function login(email: string, password: string) {
    loading.value = true
    error.value = null
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })
    loading.value = false
    if (err) { error.value = err.message; return false }
    session.value = data.session
    user.value = data.user
    return true
  }

  async function register(email: string, password: string, name: string) {
    loading.value = true
    error.value = null
    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })
    loading.value = false
    if (err) { error.value = err.message; return false }
    session.value = data.session
    user.value = data.user
    return true
  }

  async function logout() {
    await supabase.auth.signOut()
    session.value = null
    user.value = null
  }

  const isAuthenticated = () => !!session.value

  return { user, session, loading, error, init, login, register, logout, isAuthenticated }
})
