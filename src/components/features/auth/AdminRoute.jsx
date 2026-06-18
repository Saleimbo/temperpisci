import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../../store/authStore'
import { Spinner } from '../../ui/Spinner'

export function AdminRoute({ children }) {
  const { role, loading } = useAuthStore()
  if (loading) return <div className="flex h-screen items-center justify-center"><Spinner size="lg" /></div>
  if (role !== 'admin') return <Navigate to="/" replace />
  return children
}
