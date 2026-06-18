import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { AquariumForm } from '../../components/features/aquariums/AquariumForm'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AquariumsManager() {
  const [aquariums, setAquariums] = useState([])
  const [zones, setZones] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchAll = useCallback(async () => {
    const [{ data: aq, error: aqErr }, { data: z, error: zErr }] = await Promise.all([
      supabase.from('aquariums').select('*, zones(name)').order('order_index'),
      supabase.from('zones').select('*').order('order_index'),
    ])
    if (!aqErr) setAquariums(aq ?? [])
    if (!zErr) setZones(z ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar acuario?')) return
    const { error } = await supabase.from('aquariums').delete().eq('id', id)
    if (error) { toast.error(error.message); return }
    toast.success('Acuario eliminado')
    fetchAll()
  }

  const handleSave = async (formData) => {
    const op = editing
      ? supabase.from('aquariums').update(formData).eq('id', editing.id)
      : supabase.from('aquariums').insert(formData)
    const { error } = await op
    if (error) throw error
    toast.success(editing ? 'Actualizado' : 'Acuario creado')
    setShowForm(false)
    setEditing(null)
    fetchAll()
  }

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-text">Acuarios</h1>
        <Button onClick={() => setShowForm(true)} className="gap-1"><Plus className="h-4 w-4" /> Nuevo</Button>
      </div>

      <div className="space-y-2">
        {aquariums.map((aq) => (
          <Card key={aq.id} className="flex items-center gap-3 px-4 py-3">
            <div className="flex-1 min-w-0">
              <p className={`font-medium truncate ${aq.active ? 'text-text' : 'text-muted line-through'}`}>{aq.name}</p>
              <p className="text-muted text-xs">{aq.zones?.name} · {aq.min_temp}°–{aq.max_temp}°C</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setEditing(aq); setShowForm(true) }}
                className="text-muted hover:text-primary p-1"><Pencil className="h-4 w-4" /></button>
              <button type="button" onClick={() => handleDelete(aq.id)}
                className="text-muted hover:text-alert p-1"><Trash2 className="h-4 w-4" /></button>
            </div>
          </Card>
        ))}
        {aquariums.length === 0 && <p className="text-muted text-center py-8">No hay acuarios</p>}
      </div>

      {showForm && (
        <Modal onClose={() => { setShowForm(false); setEditing(null) }}>
          <AquariumForm aquarium={editing} zones={zones}
            onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null) }} />
        </Modal>
      )}
    </div>
  )
}
