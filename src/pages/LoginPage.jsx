import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LoginForm } from '../components/features/auth/LoginForm'
import { useAuthStore } from '../store/authStore'

export default function LoginPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  useEffect(() => { if (user) navigate('/', { replace: true }) }, [user, navigate])
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <LoginForm />
    </div>
  )
}
