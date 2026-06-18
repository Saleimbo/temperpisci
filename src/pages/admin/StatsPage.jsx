import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { TempChart } from '../../components/features/admin/TempChart'
import { Card } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

function DateRangePicker({ fromDate, toDate, onFromChange, onToChange }) {
  return (
    <div className="flex gap-2">
      <input type="date" value={fromDate} onChange={(e) => onFromChange(e.target.value)}
        className="flex-1 bg-card border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary" />
      <input type="date" value={toDate} onChange={(e) => onToChange(e.target.value)}
        className="flex-1 bg-card border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary" />
    </div>
  )
}

function StatCard({ label, value, unit = '°C' }) {
  return (
    <Card className="px-4 py-3 text-center">
      <p className="text-muted text-xs mb-1">{label}</p>
      <p className="text-xl font-bold font-mono text-text">{value != null ? `${value}${unit}` : '—'}</p>
    </Card>
  )
}

export default function StatsPage() {
  // Zone stats state
  const [zones, setZones] = useState([])
  const [aquariums, setAquariums] = useState([])
  const [selectedZone, setSelectedZone] = useState(null)
  const [zoneFrom, setZoneFrom] = useState(() => new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0])
  const [zoneTo, setZoneTo] = useState(() => new Date().toISOString().split('T')[0])
  const [zoneStats, setZoneStats] = useState(null)
  const [zoneChartData, setZoneChartData] = useState([])
  const [loadingZone, setLoadingZone] = useState(false)

  // Counter history state
  const [counters, setCounters] = useState([])
  const [selectedCounter, setSelectedCounter] = useState(null)
  const [counterFrom, setCounterFrom] = useState(() => new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0])
  const [counterTo, setCounterTo] = useState(() => new Date().toISOString().split('T')[0])
  const [counterData, setCounterData] = useState([])
  const [loadingCounter, setLoadingCounter] = useState(false)

  // Load zones, aquariums, counters on mount
  useEffect(() => {
    async function loadMeta() {
      const [{ data: z }, { data: aq }, { data: ctr }] = await Promise.all([
        supabase.from('zones').select('*').order('order_index'),
        supabase.from('aquariums').select('id, name').eq('active', true).order('order_index'),
        supabase.from('counters').select('id, name, unit').eq('active', true).order('order_index'),
      ])
      setZones(z ?? [])
      setAquariums(aq ?? [])
      if (z?.length > 0) setSelectedZone(z[0].id)
      setCounters(ctr ?? [])
      if (ctr?.length > 0) setSelectedCounter(ctr[0].id)
    }
    loadMeta()
  }, [])

  // Load zone temperature stats
  useEffect(() => {
    if (!selectedZone) return
    let cancelled = false
    setLoadingZone(true)
    supabase.from('readings')
      .select('temperature, recorded_at, aquariums!inner(zone_id)')
      .eq('aquariums.zone_id', selectedZone)
      .gte('recorded_at', zoneFrom)
      .lte('recorded_at', zoneTo + 'T23:59:59')
      .not('aquarium_id', 'is', null)
      .then(({ data, error }) => {
        if (cancelled) return
        if (error || !data || data.length === 0) {
          setZoneStats(null)
          setZoneChartData([])
          setLoadingZone(false)
          return
        }
        const temps = data.map((r) => parseFloat(r.temperature))
        const avg = +(temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1)
        const min = +Math.min(...temps).toFixed(1)
        const max = +Math.max(...temps).toFixed(1)
        setZoneStats({ avg, min, max })

        // Group by day for chart
        const byDay = {}
        data.forEach((r) => {
          const day = r.recorded_at.slice(0, 10)
          if (!byDay[day]) byDay[day] = []
          byDay[day].push(parseFloat(r.temperature))
        })
        const chartData = Object.entries(byDay)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([day, t]) => ({
            time: new Date(day + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }),
            avg: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1),
          }))
        setZoneChartData(chartData)
        setLoadingZone(false)
      })
    return () => { cancelled = true }
  }, [selectedZone, zoneFrom, zoneTo])

  // Load counter history
  useEffect(() => {
    if (!selectedCounter) return
    let cancelled = false
    setLoadingCounter(true)
    supabase.from('counter_readings')
      .select('value, recorded_at')
      .eq('counter_id', selectedCounter)
      .gte('recorded_at', counterFrom)
      .lte('recorded_at', counterTo + 'T23:59:59')
      .order('recorded_at')
      .then(({ data, error }) => {
        if (cancelled) return
        if (!error) {
          setCounterData((data ?? []).map((r) => ({
            time: new Date(r.recorded_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }),
            value: parseInt(r.value),
          })))
        }
        setLoadingCounter(false)
      })
    return () => { cancelled = true }
  }, [selectedCounter, counterFrom, counterTo])

  const selectedCounterObj = counters.find((c) => c.id === selectedCounter)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold text-text">Estadísticas</h1>

      {/* Section 1: Zone temperature stats */}
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-bold text-muted uppercase tracking-wider">Temperatura por zona</h2>
        <div className="flex flex-col gap-2">
          <select value={selectedZone ?? ''} onChange={(e) => setSelectedZone(e.target.value)}
            className="bg-card border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary">
            {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
          </select>
          <DateRangePicker fromDate={zoneFrom} toDate={zoneTo} onFromChange={setZoneFrom} onToChange={setZoneTo} />
        </div>
        {loadingZone && <div className="flex justify-center py-4"><Spinner size="sm" /></div>}
        {!loadingZone && zoneStats && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <StatCard label="Media" value={zoneStats.avg} />
              <StatCard label="Mínima" value={zoneStats.min} />
              <StatCard label="Máxima" value={zoneStats.max} />
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={zoneChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(v) => `${v}°`} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
                    formatter={(val) => [`${val}°C`, 'Media diaria']} />
                  <Line type="monotone" dataKey="avg" stroke="#06b6d4" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
        {!loadingZone && !zoneStats && <p className="text-muted text-xs text-center py-4">Sin datos en el periodo seleccionado</p>}
      </section>

      {/* Section 2: Individual aquarium */}
      {aquariums.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-bold text-muted uppercase tracking-wider">Acuario individual</h2>
          <TempChart aquariums={aquariums} showDateRange={true} />
        </section>
      )}

      {/* Section 3: Counter history */}
      {counters.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-bold text-muted uppercase tracking-wider">Historial de contadores</h2>
          <div className="flex flex-col gap-2">
            <select value={selectedCounter ?? ''} onChange={(e) => setSelectedCounter(e.target.value)}
              className="bg-card border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary">
              {counters.map((c) => <option key={c.id} value={c.id}>{c.name}{c.unit ? ` (${c.unit})` : ''}</option>)}
            </select>
            <DateRangePicker fromDate={counterFrom} toDate={counterTo} onFromChange={setCounterFrom} onToChange={setCounterTo} />
          </div>
          {loadingCounter && <div className="flex justify-center py-4"><Spinner size="sm" /></div>}
          {!loadingCounter && counterData.length > 0 && (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={counterData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fill: '#94a3b8', fontSize: 10 }}
                    tickFormatter={(v) => selectedCounterObj?.unit ? `${v} ${selectedCounterObj.unit}` : v} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
                    formatter={(val) => [`${val}${selectedCounterObj?.unit ? ` ${selectedCounterObj.unit}` : ''}`, 'Valor']} />
                  <Line type="monotone" dataKey="value" stroke="#a78bfa" strokeWidth={2} dot={{ r: 3, fill: '#a78bfa' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          {!loadingCounter && counterData.length === 0 && <p className="text-muted text-xs text-center py-4">Sin lecturas en el periodo seleccionado</p>}
        </section>
      )}
    </div>
  )
}
