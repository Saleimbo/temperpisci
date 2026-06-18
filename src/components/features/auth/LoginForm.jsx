import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuthStore } from '../../../store/authStore'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'

export function LoginForm() {
  const { login } = useAuthStore()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = async ({ email, password }) => {
    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Error de autenticación')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 w-full max-w-sm">
      <div className="text-center mb-4">
        <h1 className="text-2xl font-bold text-text">TemperPisci</h1>
        <p className="text-muted text-sm mt-1">Control de temperatura</p>
      </div>
      <Input label="Email" type="email" autoComplete="email"
        {...register('email', { required: 'Email requerido' })} error={errors.email?.message} />
      <Input label="Contraseña" type="password" autoComplete="current-password"
        {...register('password', { required: 'Contraseña requerida' })} error={errors.password?.message} />
      <Button type="submit" loading={isSubmitting} className="mt-2 w-full">Iniciar sesión</Button>
    </form>
  )
}
