import { useCallback } from 'react'
import toast from 'react-hot-toast'

export function useAlerts() {
  const checkTemp = useCallback((temperature, aquarium) => {
    const temp = parseFloat(temperature)
    if (isNaN(temp)) return false
    const a = parseFloat(aquarium.min_temp)
    const b = parseFloat(aquarium.max_temp)
    if (isNaN(a) || isNaN(b)) return false
    const lower = Math.min(a, b)
    const upper = Math.max(a, b)
    return temp < lower || temp > upper
  }, [])

  const triggerAlert = useCallback((temperature, aquarium) => {
    const temp = parseFloat(temperature)
    const lower = Math.min(parseFloat(aquarium.min_temp), parseFloat(aquarium.max_temp))
    const direction = temp < lower ? 'baja' : 'alta'
    if ('vibrate' in navigator) navigator.vibrate([200, 100, 200])
    toast.error(`🌡️ ALERTA: ${aquarium.name} — Temperatura ${direction} (${temp}°C)`, {
      duration: 5000,
      style: { background: '#7f1d1d', color: '#fca5a5', border: '1px solid #ef4444', fontWeight: 600 },
    })
  }, [])

  return { checkTemp, triggerAlert }
}
