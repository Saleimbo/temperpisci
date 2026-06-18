import { Spinner } from './Spinner'

export function Button({ children, loading, variant = 'primary', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary: 'bg-primary text-bg hover:bg-primary-hover active:scale-95',
    ghost: 'bg-transparent text-text border border-border hover:bg-card',
    danger: 'bg-alert/20 text-alert border border-alert hover:bg-alert/30',
    success: 'bg-success/20 text-success border border-success',
  }
  return (
    <button className={`${base} ${variants[variant]} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  )
}
