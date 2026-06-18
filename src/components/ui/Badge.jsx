export function Badge({ status }) {
  const styles = { ok: 'bg-success/20 text-success', alert: 'bg-alert/20 text-alert', pending: 'bg-muted/20 text-muted' }
  const labels = { ok: 'OK', alert: 'Alerta', pending: 'Pendiente' }
  const dotColors = { ok: 'bg-success', alert: 'bg-alert', pending: 'bg-muted' }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[status]}`} />
      {labels[status]}
    </span>
  )
}
