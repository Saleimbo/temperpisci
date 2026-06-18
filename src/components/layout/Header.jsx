import { useEffect, useState } from 'react'
import { Thermometer, Wifi, WifiOff, LogOut } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { getPendingCount } from '../../lib/offline'

export function Header() {
  const { logout, operator } = useAuthStore()
  const isOnline = useOnlineStatus()
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    const refresh = () => getPendingCount().then(setPendingCount)
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)
    window.addEventListener('sync-complete', refresh)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('online', refresh)
      window.removeEventListener('sync-complete', refresh)
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Thermometer className="h-5 w-5 text-primary" />
        <span className="font-bold text-text">TemperPisci</span>
      </div>
      <div className="flex items-center gap-3">
        {isOnline ? <Wifi className="h-4 w-4 text-success" /> : <WifiOff className="h-4 w-4 text-alert" />}
        {!isOnline && pendingCount > 0 && (
          <span className="text-xs text-alert font-mono">{pendingCount} pendientes</span>
        )}
        <span className="text-muted text-xs">{operator?.name}</span>
        <button onClick={logout} aria-label="Cerrar sesión" className="text-muted hover:text-alert transition-colors">
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  )
}
