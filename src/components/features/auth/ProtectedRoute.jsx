import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../../store/authStore'
import { Spinner } from '../../ui/Spinner'

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuthStore()
  if (loading) return <div className="flex h-screen items-center justify-center"><Spinner /></div>
  if (!user) return <Navigate to="/login" replace />
  return children
}
