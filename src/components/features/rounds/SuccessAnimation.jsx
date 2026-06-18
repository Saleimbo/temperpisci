import { CheckCircle } from 'lucide-react'
export function SuccessAnimation({ visible }) {
  if (!visible) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className="animate-ping-once bg-success/20 rounded-full p-8">
        <CheckCircle className="h-20 w-20 text-success animate-scale-in" />
      </div>
    </div>
  )
}
