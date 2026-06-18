import { create } from 'zustand'
import { supabase } from '../lib/supabase'

export const useAuthStore = create((set) => ({
  user: null,
  operator: null,
  role: null,
  loading: true,

  setSession: (user, operator) => set({
    user, operator, role: operator?.role ?? null, loading: false,
  }),
  clearSession: () => set({ user: null, operator: null, role: null, loading: false }),
  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  },
  logout: async () => {
    set({ user: null, operator: null, role: null, loading: false })
    await supabase.auth.signOut()
  },
}))
