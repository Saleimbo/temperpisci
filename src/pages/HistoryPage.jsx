import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../store/authStore'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Spinner } from '../components/ui/Spinner'
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function HistoryPage() {
  const { user, role } = useAuthStore()
  const [rounds, setRounds] = useState([])
  const [expandedId, setExpandedId] = useState(null)
  const [expandedReadings, setExpandedReadings] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dateFilter, setDateFilter] = useState('')
  const [loadingReadings, setLoadingReadings] = useState({})
  const [readingErrors, setReadingErrors] = useState({})
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    setRounds([])
    setExpandedReadings({})
    setExpandedId(null)

    let query = supabase.from('rounds').select('*, operators(name)')
      .order('started_at', { ascending: false }).limit(50)
    if (role !== 'admin') query = query.eq('operator_id', user?.id)
    if (dateFilter) query = query.eq('date', dateFilter)

    query.then(({ data, error: fetchError }) => {
      if (cancelled) return
      if (fetchError) setError(fetchError.message)
      else setRounds(data ?? [])
      setLoading(false)
    })

    return () => { cancelled = true }
  }, [user?.id, role, dateFilter])

  const toggleExpand = async (roundId) => {
    if (expandedId === roundId) { setExpandedId(null); return }
    setExpandedId(roundId)
    if (!expandedReadings[roundId]) {
      setLoadingReadings((prev) => ({ ...prev, [roundId]: true }))
      const [{ data: tempReadings, error: rErr }, { data: ctrReadings, error: cErr }] = await Promise.all([
        supabase.from('readings').select('*, aquariums(name)').eq('round_id', roundId).order('recorded_at'),
        supabase.from('counter_readings').select('*, counters(name, unit)').eq('round_id', roundId).order('recorded_at'),
      ])
      setLoadingReadings((prev) => ({ ...prev, [roundId]: false }))
      if (rErr || cErr) {
        setReadingErrors((prev) => ({ ...prev, [roundId]: rErr?.message ?? cErr?.message }))
      } else {
        const combined = [
          ...(tempReadings ?? []).map((r) => ({ ...r, _type: 'aquarium' })),
          ...(ctrReadings ?? []).map((r) => ({ ...r, _type: 'counter' })),
        ].sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at))
        setExpandedReadings((prev) => ({ ...prev, [roundId]: combined }))
      }
    }
  }

  const handleDelete = async (round) => {
    const msg = `¿Eliminar ronda del ${new Date(round.started_at).toLocaleDateString('es-ES')}? Se perderán ${round.completed_aquariums} lecturas. Esta acción no se puede deshacer.`
    if (!window.confirm(msg)) return
    setDeletingId(round.id)
    const { error } = await supabase.from('rounds').delete().eq('id', round.id)
    setDeletingId(null)
    if (error) { toast.error(error.message); return }
    setRounds((prev) => prev.filter((r) => r.id !== round.id))
    if (expandedId === round.id) setExpandedId(null)
    toast.success('Ronda eliminada')
  }

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>
  if (error) return <p className="text-alert text-center py-8">{error}</p>

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-text">Historial</h1>
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}
          className="bg-card border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary" />
      </div>

      <div className="space-y-2">
        {rounds.map((round) => (
          <Card key={round.id} className="overflow-hidden">
            <div className="w-full flex items-center gap-3 px-4 py-3">
              <button type="button" onClick={() => toggleExpand(round.id)}
                className="flex items-center gap-3 flex-1 text-left min-w-0 hover:opacity-80 transition-opacity">
                {expandedId === round.id
                  ? <ChevronDown className="h-4 w-4 text-muted flex-shrink-0" />
                  : <ChevronRight className="h-4 w-4 text-muted flex-shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-text text-sm font-medium">
                    {new Date(round.started_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                    {' '}<span className="text-muted font-normal">
                      {new Date(round.started_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </p>
                  <p className="text-muted text-xs">{round.operators?.name}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-text text-sm">{round.completed_aquariums}/{round.total_aquariums}</p>
                  {round.alerts_count > 0 && <p className="text-alert text-xs">{round.alerts_count} alertas</p>}
                  {round.finished_at && <span className="text-success text-xs">✓</span>}
                </div>
              </button>
              {role === 'admin' && (
                <button type="button" onClick={() => handleDelete(round)}
                  disabled={deletingId === round.id}
                  className="ml-2 text-muted hover:text-alert p-1 disabled:opacity-40 flex-shrink-0 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            {expandedId === round.id && (
              <div className="border-t border-border">
                {loadingReadings[round.id] && (
                  <div className="flex justify-center py-4"><Spinner size="sm" /></div>
                )}
                {readingErrors[round.id] && (
                  <p className="text-alert text-xs text-center py-3 px-4">{readingErrors[round.id]}</p>
                )}
                {expandedReadings[round.id] && expandedReadings[round.id].map((r) => (
                  <div key={r.id} className="flex items-center justify-between px-6 py-2 border-b border-border/50 last:border-0">
                    <span className="text-text text-sm">
                      {r._type === 'counter'
                        ? r.counters?.name ?? '—'
                        : r.aquariums?.name ?? r.manual_name ?? '—'}
                      {r.manual_name && <span className="ml-1 text-muted text-xs">(manual)</span>}
                      {r._type === 'counter' && <span className="ml-1 text-muted text-xs">(contador)</span>}
                    </span>
                    <div className="flex items-center gap-3">
                      {r._type === 'counter' ? (
                        <span className="font-mono text-sm font-bold text-primary">
                          {r.value}{r.counters?.unit ? ` ${r.counters.unit}` : ''}
                        </span>
                      ) : (
                        <>
                          <span className={`font-mono text-sm font-bold ${r.is_alert ? 'text-alert' : 'text-success'}`}>
                            {r.temperature}°C
                          </span>
                          <Badge status={r.is_alert ? 'alert' : 'ok'} />
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {expandedReadings[round.id] && expandedReadings[round.id].length === 0 && (
                  <p className="text-muted text-xs text-center py-3">Sin lecturas registradas</p>
                )}
              </div>
            )}
          </Card>
        ))}

        {rounds.length === 0 && (
          <p className="text-center text-muted py-12">No hay rondas registradas{dateFilter ? ' para esta fecha' : ''}</p>
        )}
      </div>
    </div>
  )
}
