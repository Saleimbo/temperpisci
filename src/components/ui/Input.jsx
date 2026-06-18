import { forwardRef } from 'react'

export const Input = forwardRef(function Input({ label, error, isAlert, className = '', ...props }, ref) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="text-muted text-xs font-medium uppercase tracking-wide">{label}</label>}
      <input
        ref={ref}
        className={`w-full rounded-xl px-4 py-3 bg-card text-text border focus:outline-none focus:ring-2 transition-colors
          ${isAlert ? 'border-alert text-alert focus:ring-alert/50' : 'border-border focus:ring-primary/50 focus:border-primary'}
          ${error ? 'border-alert' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-alert text-xs">{error}</p>}
    </div>
  )
})
