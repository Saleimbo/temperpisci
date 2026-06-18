export function RoundProgress({ completed, total, manualCount = 0 }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-muted">
        <span>
          {completed} de {total}
          {manualCount > 0 && <span className="ml-2 text-primary">+{manualCount} manual{manualCount > 1 ? 'es' : ''}</span>}
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 bg-border rounded-full overflow-hidden">
        <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
