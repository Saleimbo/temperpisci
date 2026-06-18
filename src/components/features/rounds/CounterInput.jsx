import { useEffect, useRef, useState } from 'react'

export function CounterInput({ counter, onSave, onCancel, isSaving }) {
  const inputRef = useRef(null)
  const [value, setValue] = useState('')

  useEffect(() => { inputRef.current?.focus() }, [counter.id])

  const handleSave = () => {
    if (!value || isNaN(parseInt(value, 10))) return
    onSave(counter.id, value)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="text-center">
        <h2 className="text-xl font-bold text-text">{counter.name}</h2>
        <p className="text-muted text-sm">{counter.zones?.name}{counter.unit ? ` · ${counter.unit}` : ''}</p>
      </div>

      <div className="relative">
        <input
          ref={inputRef}
          type="number"
          inputMode="numeric"
          step="1"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') onCancel() }}
          placeholder="0"
          className="w-full text-center text-6xl font-mono font-bold rounded-2xl py-8 bg-card border-2 border-border text-text focus:outline-none focus:border-primary transition-colors"
        />
        {counter.unit && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl font-mono text-muted">{counter.unit}</span>
        )}
      </div>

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
