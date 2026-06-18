import { useForm } from 'react-hook-form'
import { Input } from '../../ui/Input'
import { Button } from '../../ui/Button'

export function ZoneForm({ zone, onSave, onCancel }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: zone ?? { name: '', order_index: 0 },
  })
  const onSubmit = async (data) => await onSave({ name: data.name, order_index: parseInt(data.order_index) })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <h3 className="font-bold text-text">{zone ? 'Editar zona' : 'Nueva zona'}</h3>
      <Input label="Nombre" {...register('name', { required: 'Requerido' })} error={errors.name?.message} />
      <Input label="Orden" type="number" {...register('order_index')} />
      <div className="flex gap-3">
        <Button type="button" variant="ghost" onClick={onCancel} className="flex-1">Cancelar</Button>
        <Button type="submit" loading={isSubmitting} className="flex-1">Guardar</Button>
      </div>
    </form>
  )
}
