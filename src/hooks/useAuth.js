import { useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../store/authStore'

async function loadOperator(user, setSession, clearSession) {
  const { data: operator } = await supabase
    .from('operators').select('id, name, role, active').eq('id', user.id).single()

  if (!operator?.active) {
    await supabase.auth.signOut()
    clearSession()
    return
  }

  setSession(user, operator)
}

export function useAuthInit() {
  const { setSession, clearSession } = useAuthStore()

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) await loadOperator(session.user, setSession, clearSession)
        else clearSession()
      }
    )
    return () => subscription.unsubscribe()
  // Zustand actions are stable references — empty deps array is intentional
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

export function useAuth() { return useAuthStore() }
