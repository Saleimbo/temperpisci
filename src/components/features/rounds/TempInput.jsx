import { useEffect, useRef, useState } from 'react'
import { useAlerts } from '../../../hooks/useAlerts'

export function TempInput({ aquarium, onSave, onCancel, isSaving }) {
  const inputRef = useRef(null)
  const [value, setValue] = useState('')
  const { checkTemp } = useAlerts()

  useEffect(() => { inputRef.current?.focus() }, [aquarium.id])

  const isAlert = value ? checkTemp(value, aquarium) : false

  const handleSave = () => {
    if (!value || isNaN(parseFloat(value))) return
    onSave(aquarium.id, value)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="text-center">
        <h2 className="text-xl font-bold text-text">{aquarium.name}</h2>
        <p className="text-muted text-sm">{aquarium.zones?.name} · {Math.min(parseFloat(aquarium.min_temp), parseFloat(aquarium.max_temp))}°–{Math.max(parseFloat(aquarium.min_temp), parseFloat(aquarium.max_temp))}°C</p>
        {aquarium.last_reading && (
          <p className="text-muted text-xs mt-1">Última: <span className="font-mono text-text">{aquarium.last_reading}°C</span></p>
        )}
      </div>

      <div className="relative">
        <input
          ref={inputRef}
          type="number"
          inputMode="numeric"
          step="0.1"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') onCancel() }}
          placeholder="00.0"
          className={`w-full text-center text-6xl font-mono font-bold rounded-2xl py-8 bg-card border-2 focus:outline-none transition-colors
            ${isAlert ? 'border-alert text-alert bg-alert/10' : 'border-border text-text focus:border-primary'}`}
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl font-mono text-muted">°C</span>
      </div>

      {isAlert && (
        <div className="bg-alert/10 border border-alert rounded-xl px-4 py-2 text-alert text-sm text-center font-semibold">
          ⚠ Fuera de rango ({Math.min(parseFloat(aquarium.min_temp), parseFloat(aquarium.max_temp))}°C – {Math.max(parseFloat(aquarium.min_temp), parseFloat(aquarium.max_temp))}°C)
        </div>
      )}

      <div className="flex gap-3">
        <button onClick={onCancel}
          className="flex-1 py-4 rounded-xl border border-border text-muted hover:text-text transition-colors">
          Cancelar
        </button>
        <button onClick={handleSave} disabled={!value || isSaving}
          className="flex-1 py-4 rounded-xl bg-primary text-bg font-bold hover:bg-primary-hover disabled:opacity-40 transition-colors active:scale-95">
          {isSaving ? 'Guardando...' : 'Guardar ✓'}
        </button>
      </div>
    </div>
  )
}
