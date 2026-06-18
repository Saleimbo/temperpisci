import { Badge } from '../../ui/Badge'
import { useRoundStore } from '../../../store/roundStore'
import { Gauge } from 'lucide-react'

export function AquariumListItem({ aquarium: item, index, onClick }) {
  const reading = useRoundStore((s) => s.readings[item.id])
  const isCounter = item._type === 'counter'
  const status = reading ? (reading.is_alert ? 'alert' : 'ok') : 'pending'

  return (
    <button onClick={() => onClick(index)}
      className="w-full flex items-center gap-3 px-4 py-3 bg-card border border-border rounded-xl hover:border-primary active:scale-[0.98] transition-all text-left">
      {isCounter && <Gauge className="h-4 w-4 text-muted flex-shrink-0" />}
      <div className="flex-1 min-w-0">
        <p className="text-text font-medium truncate">{item.name}</p>
        {reading && !isCounter && <p className="text-xs font-mono text-muted">{reading.temperature}°C</p>}
        {reading && isCounter && <p className="text-xs font-mono text-muted">{reading.value}{item.unit ? ` ${item.unit}` : ''}</p>}
      </div>
      <Badge status={status} />
    </button>
  )
}
