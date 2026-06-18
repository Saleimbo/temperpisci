export function Card({ children, className = '', ...props }) {
  return (
    <div className={`bg-card rounded-card border border-border ${className}`} {...props}>
      {children}
    </div>
  )
}
