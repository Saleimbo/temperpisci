import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { OperatorForm } from '../../components/features/admin/OperatorForm'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import { Plus, UserCheck, UserX } from 'lucide-react'
import toast from 'react-hot-toast'

export default function OperatorsManager() {
  const [operators, setOperators] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchOperators = useCallback(async () => {
    const { data, error } = await supabase.from('operators').select('id, name, role, active').order('created_at')
    if (error) toast.error('Error cargando operadores: ' + error.message)
    else setOperators(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchOperators() }, [fetchOperators])

  const toggleActive = async (op) => {
    const { error } = await supabase.from('operators').update({ active: !op.active }).eq('id', op.id)
    if (error) { toast.error(error.message); return }
    toast.success(op.active ? 'Operador desactivado' : 'Operador activado')
    fetchOperators()
  }

  const handleCreate = async (formData) => {
    const { data, error } = await supabase.functions.invoke('create-operator', {
      body: { name: formData.name, email: formData.email, password: formData.password, role: formData.role },
    })
    if (error) throw error
    if (data?.error) throw new Error(data.error)
    toast.success('Operador creado')
    setShowForm(false)
    fetchOperators()
  }

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-text">Operadores</h1>
        <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> Nuevo</Button>
      </div>

      <div className="space-y-2">
        {operators.map((op) => (
          <Card key={op.id} className="flex items-center gap-3 px-4 py-3">
            <div className="flex-1">
              <p className={`font-medium ${op.active ? 'text-text' : 'text-muted line-through'}`}>{op.name}</p>
              <p className="text-muted text-xs capitalize">{op.role}</p>
            </div>
            <button type="button" onClick={() => toggleActive(op)}
              className={`p-1 ${op.active ? 'text-success hover:text-muted' : 'text-muted hover:text-success'}`}>
              {op.active ? <UserCheck className="h-5 w-5" /> : <UserX className="h-5 w-5" />}
            </button>
          </Card>
        ))}
        {operators.length === 0 && <p className="text-muted text-center py-8">No hay operadores</p>}
      </div>

      {showForm && (
        <Modal onClose={() => setShowForm(false)}>
          <OperatorForm onSave={handleCreate} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  )
}
