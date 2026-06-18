import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { CounterForm } from '../../components/features/admin/CounterForm'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CountersManager() {
  const [counters, setCounters] = useState([])
  const [zones, setZones] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchAll = useCallback(async () => {
    const [{ data: ctr, error: ctrErr }, { data: z, error: zErr }] = await Promise.all([
      supabase.from('counters').select('*, zones(name)').order('order_index'),
      supabase.from('zones').select('*').order('order_index'),
    ])
    if (!ctrErr) setCounters(ctr ?? [])
    if (!zErr) setZones(z ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar contador? Se perderán todas sus lecturas históricas.')) return
    const { error } = await supabase.from('counters').delete().eq('id', id)
    if (error) { toast.error(error.message); return }
    toast.success('Contador eliminado')
    fetchAll()
  }

  const handleSave = async (formData) => {
    const op = editing
      ? supabase.from('counters').update(formData).eq('id', editing.id)
      : supabase.from('counters').insert(formData)
    const { error } = await op
    if (error) throw error
    toast.success(editing ? 'Actualizado' : 'Contador creado')
    setShowForm(false)
    setEditing(null)
    fetchAll()
  }

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-text">Contadores</h1>
        <Button onClick={() => setShowForm(true)} className="gap-1"><Plus className="h-4 w-4" /> Nuevo</Button>
      </div>

      <div className="space-y-2">
        {counters.map((ctr) => (
          <Card key={ctr.id} className="flex items-center gap-3 px-4 py-3">
            <div className="flex-1 min-w-0">
              <p className={`font-medium truncate ${ctr.active ? 'text-text' : 'text-muted line-through'}`}>{ctr.name}</p>
              <p className="text-muted text-xs">
                {ctr.zones?.name}{ctr.unit ? ` · ${ctr.unit}` : ''} · Orden: {ctr.order_index}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setEditing(ctr); setShowForm(true) }}
                className="text-muted hover:text-primary p-1"><Pencil className="h-4 w-4" /></button>
              <button type="button" onClick={() => handleDelete(ctr.id)}
                className="text-muted hover:text-alert p-1"><Trash2 className="h-4 w-4" /></button>
            </div>
          </Card>
        ))}
        {counters.length === 0 && <p className="text-muted text-center py-8">No hay contadores</p>}
      </div>

      {showForm && (
        <Modal onClose={() => { setShowForm(false); setEditing(null) }}>
          <CounterForm counter={editing} zones={zones}
            onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null) }} />
        </Modal>
      )}
    </div>
  )
}
