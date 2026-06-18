import { useForm } from 'react-hook-form'
import { Input } from '../../ui/Input'
import { Button } from '../../ui/Button'

export function OperatorForm({ onSave, onCancel }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { role: 'operator' } })
  return (
    <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4">
      <h3 className="font-bold text-text">Nuevo operador</h3>
      <Input label="Nombre completo" {...register('name', { required: 'Requerido' })} error={errors.name?.message} />
      <Input label="Email" type="email" {...register('email', { required: 'Requerido' })} error={errors.email?.message} />
      <Input label="Contraseña inicial" type="password"
        {...register('password', { required: 'Requerido', minLength: { value: 6, message: 'Mínimo 6 caracteres' } })}
        error={errors.password?.message} />
      <div className="flex flex-col gap-1">
        <label className="text-muted text-xs font-medium uppercase tracking-wide">Rol</label>
        <select {...register('role')} className="w-full rounded-xl px-4 py-3 bg-card text-text border border-border focus:outline-none">
          <option value="operator">Operador</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onCancel} className="flex-1">Cancelar</Button>
        <Button type="submit" loading={isSubmitting} className="flex-1">Crear</Button>
      </div>
    </form>
  )
}
