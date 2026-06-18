import { useEffect } from 'react'
import { X } from 'lucide-react'

export function Modal({ children, onClose, title }) {
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-card border border-border rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {title && (
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h3 className="font-bold text-text">{title}</h3>
            <button onClick={onClose} className="text-muted hover:text-text"><X className="h-5 w-5" /></button>
          </div>
        )}
        <div className="p-4">{children}</div>
      </div>
    </div>
  )
}
