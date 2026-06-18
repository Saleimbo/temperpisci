import { useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useRoundStore } from '../store/roundStore'
import { useAuthStore } from '../store/authStore'
import { useAlerts } from './useAlerts'
import { enqueueReading } from '../lib/offline'

export function useRound() {
  const user = useAuthStore((s) => s.user)
  const { checkTemp, triggerAlert } = useAlerts()

  const startRound = useCallback(async (items) => {
    const { data: round, error } = await supabase.from('rounds')
      .insert({ operator_id: user.id, total_aquariums: items.length, date: new Date().toISOString().split('T')[0] })
      .select().single()
    if (error) throw error
    useRoundStore.getState().setActiveRound(round)
    useRoundStore.getState().setItems(items)
    return round
  }, [user])

  const saveReading = useCallback(async (itemId, value) => {
    const { activeRound, items } = useRoundStore.getState()
    const item = items.find((i) => i.id === itemId)

    useRoundStore.getState().setIsSaving(true)

    try {
      if (item._type === 'counter') {
        const payload = {
          round_id: activeRound.id,
          counter_id: itemId,
          value: parseInt(value, 10),
          recorded_at: new Date().toISOString(),
        }

        if (!navigator.onLine) {
          useRoundStore.getState().recordReading(itemId, { ...payload, id: `local-${Date.now()}`, _type: 'counter' })
          useRoundStore.getState().setShowSuccess(true)
          setTimeout(() => useRoundStore.getState().setShowSuccess(false), 600)
          const { default: toast } = await import('react-hot-toast')
          toast('Guardado sin conexión. Se sincronizará al reconectar.', { icon: '📶' })
          return { offline: true }
        }

        const completedCount = Object.keys(useRoundStore.getState().readings).length + 1
        const { data: reading, error } = await supabase.from('counter_readings').insert(payload).select().single()
        if (error) throw error

        useRoundStore.getState().recordReading(itemId, { ...reading, _type: 'counter' })
        await supabase.from('rounds').update({ completed_aquariums: completedCount }).eq('id', activeRound.id)
        useRoundStore.getState().setShowSuccess(true)
        setTimeout(() => useRoundStore.getState().setShowSuccess(false), 600)
        return { reading }
      }

      // Aquarium reading
      const temp = parseFloat(value)
      const isAlert = checkTemp(temp, item)

      const payload = {
        round_id: activeRound.id,
        aquarium_id: itemId,
        temperature: temp,
        is_alert: isAlert,
        recorded_at: new Date().toISOString(),
        source: 'manual',
      }

      if (!navigator.onLine) {
        await enqueueReading(payload)
        useRoundStore.getState().recordReading(itemId, { ...payload, id: `local-${Date.now()}`, _type: 'aquarium' })
        if (isAlert) triggerAlert(temp, item)
        useRoundStore.getState().setShowSuccess(true)
        setTimeout(() => useRoundStore.getState().setShowSuccess(false), 600)
        const { default: toast } = await import('react-hot-toast')
        toast('Guardado sin conexión. Se sincronizará al reconectar.', { icon: '📶' })
        return { reading: payload, isAlert, offline: true }
      }

      const completedCount = Object.keys(useRoundStore.getState().readings).length + 1
      const { data: reading, error } = await supabase.from('readings').insert(payload).select().single()
      if (error) throw error

      useRoundStore.getState().recordReading(itemId, { ...reading, _type: 'aquarium' })
      await supabase.from('rounds').update({ completed_aquariums: completedCount }).eq('id', activeRound.id)

      if (isAlert) triggerAlert(temp, item)
      useRoundStore.getState().setShowSuccess(true)
      setTimeout(() => useRoundStore.getState().setShowSuccess(false), 600)

      return { reading, isAlert }
    } finally {
      useRoundStore.getState().setIsSaving(false)
    }
  }, [checkTemp, triggerAlert])

  const finishRound = useCallback(async () => {
    const { activeRound, readings } = useRoundStore.getState()
    const alerts = Object.values(readings).filter((r) => r.is_alert).length
    const { error } = await supabase.from('rounds')
      .update({ finished_at: new Date().toISOString(), alerts_count: alerts })
      .eq('id', activeRound.id)
    if (error) throw error
    useRoundStore.getState().reset()
  }, [])

  const saveManualReading = useCallback(async (name, zoneId, temperature) => {
    const { activeRound } = useRoundStore.getState()
    const temp = parseFloat(temperature)

    const payload = {
      round_id: activeRound.id,
      aquarium_id: null,
      manual_name: name,
      temperature: temp,
      is_alert: false,
      recorded_at: new Date().toISOString(),
      source: 'manual',
    }

    if (!navigator.onLine) {
      await enqueueReading(payload)
      useRoundStore.getState().addManualReading()
      const { default: toast } = await import('react-hot-toast')
      toast('Guardado sin conexión. Se sincronizará al reconectar.', { icon: '📶' })
      return
    }

    const { error } = await supabase.from('readings').insert(payload)
    if (error) throw error
    useRoundStore.getState().addManualReading()
  }, [])

  return { startRound, saveReading, finishRound, saveManualReading }
}
