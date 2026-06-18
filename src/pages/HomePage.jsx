import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../store/authStore'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export default function HomePage() {
  const { user, operator } = useAuthStore()
  const [rounds, setRounds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    supabase.from('rounds').select('*').eq('date', today).eq('operator_id', user.id)
      .order('started_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (fetchError) setError(fetchError.message)
        else setRounds(data ?? [])
        setLoading(false)
      })
  }, [user.id])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Hola, {operator?.name?.split(' ')[0]}</h1>
        <p className="text-muted text-sm">
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {error && <p className="text-alert text-sm text-center py-4">{error}</p>}
      <Button onClick={() => navigate('/round')} className="w-full py-5 text-lg">▶ Nueva ronda</Button>

      {!loading && rounds.length > 0 && (
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted mb-3">Rondas de hoy</h2>
          <div className="space-y-2">
            {rounds.map((round) => (
              <Card key={round.id} className="px-4 py-3 flex justify-between items-center">
                <div>
                  <p className="text-text text-sm font-medium">{round.completed_aquariums}/{round.total_aquariums} acuarios</p>
                  <p className="text-muted text-xs">
                    {formatDistanceToNow(new Date(round.started_at), { addSuffix: true, locale: es })}
                  </p>
                </div>
                <div className="text-right">
                  {round.alerts_count > 0 && <p className="text-alert text-sm font-bold">{round.alerts_count} alertas</p>}
                  {round.finished_at && <p className="text-success text-xs">Completada</p>}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
