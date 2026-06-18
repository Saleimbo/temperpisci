import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { Card } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import { Thermometer, Fish, Users, AlertTriangle, Gauge } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ aquariums: 0, rounds30: 0, alerts30: 0, operators: 0, counters: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      const since = new Date(Date.now() - 30 * 86400000).toISOString()
      const [
        { count: aqCount },
        { data: rounds },
        { count: opCount },
        { count: ctrCount },
      ] = await Promise.all([
        supabase.from('aquariums').select('*', { count: 'exact', head: true }).eq('active', true),
        supabase.from('rounds').select('alerts_count').gte('started_at', since),
        supabase.from('operators').select('*', { count: 'exact', head: true }).eq('active', true),
        supabase.from('counters').select('*', { count: 'exact', head: true }).eq('active', true),
      ])
      const totalAlerts = rounds?.reduce((sum, r) => sum + (r.alerts_count ?? 0), 0) ?? 0
      setStats({ aquariums: aqCount ?? 0, rounds30: rounds?.length ?? 0, alerts30: totalAlerts, operators: opCount ?? 0, counters: ctrCount ?? 0 })
      setLoading(false)
    }
    fetchStats()
  }, [])

  const statCards = [
    { label: 'Acuarios activos', value: stats.aquariums, icon: Fish, color: 'text-primary' },
    { label: 'Rondas (30d)', value: stats.rounds30, icon: Thermometer, color: 'text-success' },
    { label: 'Alertas (30d)', value: stats.alerts30, icon: AlertTriangle, color: 'text-alert' },
    { label: 'Operadores', value: stats.operators, icon: Users, color: 'text-muted' },
    { label: 'Contadores activos', value: stats.counters, icon: Gauge, color: 'text-primary' },
  ]

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-text">Panel Admin</h1>

      <div className="grid grid-cols-2 gap-3">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="px-4 py-4">
            <Icon className={`h-5 w-5 ${color} mb-2`} />
            <p className="text-2xl font-bold text-text">{value}</p>
            <p className="text-muted text-xs mt-0.5">{label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { to: '/admin/aquariums', label: 'Acuarios' },
          { to: '/admin/counters', label: 'Contadores' },
          { to: '/admin/zones', label: 'Zonas' },
          { to: '/admin/operators', label: 'Operadores' },
          { to: '/admin/stats', label: 'Estadísticas' },
        ].map(({ to, label }) => (
          <Link key={to} to={to}
            className="py-4 rounded-xl border border-border text-center text-text hover:border-primary hover:text-primary transition-colors">
            {label}
          </Link>
        ))}
      </div>
    </div>
  )
}
