import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useAquariums() {
  const [aquariums, setAquariums] = useState([])
  const [counters, setCounters] = useState([])
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function fetchData(showLoading = true) {
      if (showLoading) setLoading(true)
      try {
        const [
          { data: zonesData, error: zonesErr },
          { data: aqData, error: aqErr },
          { data: ctrData, error: ctrErr },
        ] = await Promise.all([
          supabase.from('zones').select('*').order('order_index'),
          supabase.from('aquariums').select('*, zones(name, order_index)').eq('active', true).order('order_index'),
          supabase.from('counters').select('*, zones(name, order_index)').eq('active', true).order('order_index'),
        ])
        if (zonesErr) throw zonesErr
        if (aqErr) throw aqErr
        if (ctrErr) throw ctrErr
        if (!cancelled) {
          setZones(zonesData ?? [])
          setAquariums(aqData ?? [])
          setCounters(ctrData ?? [])
        }
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchData()

    const channelName = `aquariums-rt-${Math.random().toString(36).slice(2)}`
    const channel = supabase.channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'aquariums' }, () => fetchData(false))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'counters' }, () => fetchData(false))
      .subscribe()

    return () => { cancelled = true; supabase.removeChannel(channel) }
  }, [])

  // Grouped by zone with items sorted by order_index, mixing aquariums and counters
  const grouped = zones.map((zone) => {
    const zoneAquariums = aquariums.filter((a) => a.zone_id === zone.id).map((a) => ({ ...a, _type: 'aquarium' }))
    const zoneCounters = counters.filter((c) => c.zone_id === zone.id).map((c) => ({ ...c, _type: 'counter' }))
    return {
      zone,
      items: [...zoneAquariums, ...zoneCounters].sort((a, b) => a.order_index - b.order_index),
    }
  })

  // Flat unified list of all active items sorted by zone then order_index
  const flatItems = zones.flatMap((zone) => {
    const zoneAquariums = aquariums.filter((a) => a.zone_id === zone.id).map((a) => ({ ...a, _type: 'aquarium' }))
    const zoneCounters = counters.filter((c) => c.zone_id === zone.id).map((c) => ({ ...c, _type: 'counter' }))
    return [...zoneAquariums, ...zoneCounters].sort((a, b) => a.order_index - b.order_index)
  })

  // Backward-compat: flat aquariums-only list
  const flat = zones.flatMap((zone) => aquariums.filter((a) => a.zone_id === zone.id))

  return { aquariums, counters, zones, grouped, flat, flatItems, loading, error }
}
