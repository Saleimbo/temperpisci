import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { syncPending, getPendingCount } from '../lib/offline'
import { supabase } from '../lib/supabase'

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  const handleOnline = useCallback(async () => {
    setIsOnline(true)
    const count = await getPendingCount()
    if (count > 0) {
      toast.loading(`Sincronizando ${count} lecturas...`, { id: 'sync' })
      const { synced, failed } = await syncPending(supabase)
      if (failed === 0) {
        toast.success(`${synced} lecturas sincronizadas`, { id: 'sync' })
      } else {
        toast.error(`${synced} sincronizadas, ${failed} fallaron`, { id: 'sync' })
      }
      window.dispatchEvent(new Event('sync-complete'))
    }
  }, [])

  const handleOffline = useCallback(() => setIsOnline(false), [])

  useEffect(() => {
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [handleOnline, handleOffline])

  return isOnline
}
