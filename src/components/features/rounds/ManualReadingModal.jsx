import { useState } from 'react'
import { Modal } from '../../ui/Modal'
import { Button } from '../../ui/Button'

export function ManualReadingModal({ zones, onSave, onClose }) {
  const [name, setName] = useState('')
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? '')
  const [temp, setTemp] = useState('')
  const [saving, setSaving] = useState(false)

  const tempValid = temp !== '' && !isNaN(parseFloat(temp))
  const canSave = name.trim() && tempValid

  const handleSave = async () => {
    if (!canSave) return
    setSaving(true)
    try {
      await onSave(name.trim(), zoneId || null, temp)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      <div className="flex flex-col gap-4">
        <h3 className="font-bold text-text">Lectura manual</h3>

        <div className="flex flex-col gap-1">
          <label className="text-muted text-xs font-medium uppercase tracking-wide">Nombre</label>
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Acuario extra zona A"
            className="w-full rounded-xl px-4 py-3 bg-card text-text border border-border focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        {zones.length > 0 && (
          <div className="flex flex-col gap-1">
            <label className="text-muted text-xs font-medium uppercase tracking-wide">Zona</label>
            <select
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="w-full rounded-xl px-4 py-3 bg-card text-text border border-border focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>{z.name}</option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-muted text-xs font-medium uppercase tracking-wide">Temperatura (°C)</label>
          <input
            type="number"
            inputMode="decimal"
            step="0.1"
            value={temp}
            onChange={(e) => setTemp(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave() }}
            placeholder="00.0"
            className="w-full rounded-xl px-4 py-3 bg-card text-text border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono text-lg"
          />
        </div>

        <div className="flex gap-3 mt-2">
          <Button type="button" variant="ghost" onClick={onClose} className="flex-1">Cancelar</Button>
          <Button
            onClick={handleSave}
            loading={saving}
            disabled={!canSave}
            className="flex-1"
          >
            Guardar ✓
          </Button>
        </div>
      </div>
    </Modal>
  )
}
