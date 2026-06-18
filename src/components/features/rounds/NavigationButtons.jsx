import { ChevronLeft, ChevronRight } from 'lucide-react'
export function NavigationButtons({ onPrev, onNext, hasPrev, hasNext }) {
  return (
    <div className="flex gap-2">
      <button onClick={onPrev} disabled={!hasPrev}
        className="flex items-center gap-1 px-4 py-2 rounded-xl border border-border text-muted hover:text-text disabled:opacity-30 transition-colors text-sm">
        <ChevronLeft className="h-4 w-4" /> Anterior
      </button>
      <button onClick={onNext} disabled={!hasNext}
        className="flex items-center gap-1 px-4 py-2 rounded-xl border border-border text-muted hover:text-text disabled:opacity-30 transition-colors text-sm ml-auto">
        Siguiente <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  )
}
