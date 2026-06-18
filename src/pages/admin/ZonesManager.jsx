import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { ZoneForm } from '../../components/features/admin/ZoneForm'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ZonesManager() {
  const [zones, setZones] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchZones = useCallback(async () => {
    const { data, error } = await supabase.from('zones').select('*').order('order_index')
    if (!error) setZones(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchZones() }, [fetchZones])

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar zona? Se eliminarán los acuarios asociados.')) return
    const { error } = await supabase.from('zones').delete().eq('id', id)
    if (error) { toast.error(error.message); return }
    toast.success('Zona eliminada')
    fetchZones()
  }

  const handleSave = async (formData) => {
    const op = editing
      ? supabase.from('zones').update(formData).eq('id', editing.id)
      : supabase.from('zones').insert(formData)
    const { error } = await op
    if (error) throw error
    toast.success(editing ? 'Zona actualizada' : 'Zona creada')
    setShowForm(false)
    setEditing(null)
    fetchZones()
  }

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-text">Zonas</h1>
        <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Nueva</Button>
      </div>

      <div className="space-y-2">
        {zones.map((zone) => (
          <Card key={zone.id} className="flex items-center gap-3 px-4 py-3">
            <div className="flex-1">
              <p className="text-text font-medium">{zone.name}</p>
              <p className="text-muted text-xs">Orden: {zone.order_index}</p>
            </div>
            <button type="button" onClick={() => { setEditing(zone); setShowForm(true) }}
              className="text-muted hover:text-primary p-1"><Pencil className="h-4 w-4" /></button>
            <button type="button" onClick={() => handleDelete(zone.id)}
              className="text-muted hover:text-alert p-1"><Trash2 className="h-4 w-4" /></button>
          </Card>
        ))}
        {zones.length === 0 && <p className="text-muted text-center py-8">No hay zonas</p>}
      </div>

      {showForm && (
        <Modal onClose={() => { setShowForm(false); setEditing(null) }}>
          <ZoneForm zone={editing} onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null) }} />
        </Modal>
      )}
    </div>
  )
}
