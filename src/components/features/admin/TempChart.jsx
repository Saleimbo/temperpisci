import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { supabase } from '../../../lib/supabase'

export function TempChart({ aquariums, showDateRange = false }) {
  const [selectedId, setSelectedId] = useState(null)
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date(Date.now() - 30 * 86400000)
    return d.toISOString().split('T')[0]
  })
  const [toDate, setToDate] = useState(() => new Date().toISOString().split('T')[0])

  useEffect(() => {
    if (aquariums.length > 0 && selectedId === null) setSelectedId(aquariums[0].id)
  }, [aquariums, selectedId])

  useEffect(() => {
    if (!selectedId) return
    let cancelled = false
    setLoading(true)
    supabase.from('readings').select('temperature, recorded_at')
      .eq('aquarium_id', selectedId)
      .gte('recorded_at', fromDate)
      .lte('recorded_at', toDate + 'T23:59:59')
      .order('recorded_at')
      .then(({ data: readings, error }) => {
        if (cancelled) return
        if (!error) {
          setData((readings ?? []).map((r) => ({
            time: new Date(r.recorded_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }),
            temp: parseFloat(r.temperature),
          })))
        }
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [selectedId, fromDate, toDate])

  return (
    <div className="flex flex-col gap-3">
      <select value={selectedId ?? ''} onChange={(e) => setSelectedId(e.target.value)}
        className="bg-card border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary">
        {aquariums.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>

      {showDateRange && (
        <div className="flex gap-2">
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
            className="flex-1 bg-card border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary" />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)}
            className="flex-1 bg-card border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary" />
        </div>
      )}

      {loading && <div className="h-48 flex items-center justify-center"><span className="text-muted text-sm">Cargando...</span></div>}
      {!loading && (
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(v) => `${v}°`} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
                formatter={(val) => [`${val}°C`, 'Temperatura']} />
              <Line type="monotone" dataKey="temp" stroke="#06b6d4" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      {!loading && data.length === 0 && <p className="text-muted text-xs text-center py-4">Sin datos en el periodo seleccionado</p>}
    </div>
  )
}
