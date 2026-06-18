import { useForm } from 'react-hook-form'
import { useState, useRef, useEffect } from 'react'
import { supabase } from '../../../lib/supabase'
import { Input } from '../../ui/Input'
import { Button } from '../../ui/Button'

export function AquariumForm({ aquarium, zones, onSave, onCancel }) {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: aquarium ?? { min_temp: 22.0, max_temp: 28.0, order_index: 0, active: true },
  })
  const [orderWarning, setOrderWarning] = useState(null)
  const debounceRef = useRef(null)
  const watchedOrderIndex = watch('order_index')

  useEffect(() => {
    clearTimeout(debounceRef.current)
    setOrderWarning(null)
    const idx = parseInt(watchedOrderIndex)
    if (isNaN(idx)) return
    debounceRef.current = setTimeout(async () => {
      const [{ data: aqDups }, { data: ctrDups }] = await Promise.all([
        supabase.from('aquariums').select('id, name').eq('order_index', idx).neq('id', aquarium?.id ?? '00000000-0000-0000-0000-000000000000'),
        supabase.from('counters').select('id, name').eq('order_index', idx),
      ])
      const all = [...(aqDups ?? []), ...(ctrDups ?? [])]
      if (all.length > 0) setOrderWarning(`El orden ${idx} ya lo usa "${all[0].name}"`)
    }, 400)
    return () => clearTimeout(debounceRef.current)
  }, [watchedOrderIndex, aquarium?.id])

  const onSubmit = async (data) => {
    await onSave({
      name: data.name, zone_id: data.zone_id,
      min_temp: parseFloat(data.min_temp), max_temp: parseFloat(data.max_temp),
      order_index: parseInt(data.order_index), notes: data.notes || null, active: data.active,
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <h3 className="font-bold text-text">{aquarium ? 'Editar acuario' : 'Nuevo acuario'}</h3>
      <Input label="Nombre" {...register('name', { required: 'Requerido' })} error={errors.name?.message} />
      <div className="flex flex-col gap-1">
        <label className="text-muted text-xs font-medium uppercase tracking-wide">Zona</label>
        <select {...register('zone_id', { required: 'Requerido' })}
          className="w-full rounded-xl px-4 py-3 bg-card text-text border border-border focus:outline-none focus:ring-2 focus:ring-primary/50">
          <option value="">Seleccionar...</option>
          {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
        {errors.zone_id && <p className="text-alert text-xs">{errors.zone_id.message}</p>}
      </div>
      <div className="flex gap-3">
        <Input label="Min °C" type="number" step="0.1" {...register('min_temp')} className="flex-1" />
        <Input label="Max °C" type="number" step="0.1" {...register('max_temp')} className="flex-1" />
      </div>
      <div className="flex flex-col gap-1">
        <Input label="Orden" type="number" {...register('order_index')} />
        {orderWarning && <p className="text-yellow-400 text-xs">{orderWarning}</p>}
      </div>
      <Input label="Notas (opcional)" {...register('notes')} />
      <div className="flex items-center gap-2">
        <input type="checkbox" id="active" {...register('active')} className="h-4 w-4 accent-primary" />
        <label htmlFor="active" className="text-text text-sm">Activo</label>
      </div>
      <div className="flex gap-3 mt-2">
        <Button type="button" variant="ghost" onClick={onCancel} className="flex-1">Cancelar</Button>
        <Button type="submit" loading={isSubmitting} className="flex-1">Guardar</Button>
      </div>
    </form>
  )
}
