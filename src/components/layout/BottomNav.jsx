import { NavLink } from 'react-router-dom'
import { Home, ClipboardList, History, Settings } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const base = [
  { to: '/', icon: Home, label: 'Inicio' },
  { to: '/round', icon: ClipboardList, label: 'Ronda' },
  { to: '/history', icon: History, label: 'Historial' },
]

export function BottomNav() {
  const { role } = useAuthStore()
  const items = role === 'admin' ? [...base, { to: '/admin', icon: Settings, label: 'Admin' }] : base

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border">
      <div className="flex items-center justify-around py-2 max-w-lg mx-auto">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 p-2 rounded-xl text-xs transition-colors ${isActive ? 'text-primary' : 'text-muted hover:text-text'}`
            }
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
