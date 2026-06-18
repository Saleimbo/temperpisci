import { useMemo, useState } from 'react'
import { useRoundStore } from '../store/roundStore'
import { useRound } from '../hooks/useRound'
import { useAquariums } from '../hooks/useAquariums'
import { AquariumList } from '../components/features/rounds/AquariumList'
import { TempInput } from '../components/features/rounds/TempInput'
import { CounterInput } from '../components/features/rounds/CounterInput'
import { NavigationButtons } from '../components/features/rounds/NavigationButtons'
import { RoundProgress } from '../components/features/rounds/RoundProgress'
import { SuccessAnimation } from '../components/features/rounds/SuccessAnimation'
import { ManualReadingModal } from '../components/features/rounds/ManualReadingModal'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import toast from 'react-hot-toast'

export default function RoundPage() {
  const { flatItems, grouped, zones, loading, error: aquariumsError } = useAquariums()
  const { activeRound, currentIndex, showSuccess, isSaving, items, readings, manualCount } = useRoundStore()
  const { startRound, saveReading, finishRound, saveManualReading } = useRound()
  const [showManualModal, setShowManualModal] = useState(false)

  const groupedWithIndex = useMemo(() => grouped.map((g) => ({
    ...g,
    items: g.items.map((item) => ({ ...item, _globalIndex: flatItems.findIndex((f) => f.id === item.id) })),
  })), [grouped, flatItems])

  const handleStart = async () => {
    try {
      await startRound(flatItems)
      useRoundStore.getState().setCurrentIndex(0)
    } catch (err) { toast.error('Error: ' + err.message) }
  }

  const handleSave = async (itemId, value) => {
    try {
      await saveReading(itemId, value)
      const next = useRoundStore.getState().getNextPendingIndex(
        useRoundStore.getState().currentIndex
      )
      setTimeout(() => useRoundStore.getState().setCurrentIndex(next), 650)
    } catch (err) { toast.error('Error guardando: ' + err.message) }
  }

  const handleManualSave = async (name, zoneId, temperature) => {
    try {
      await saveManualReading(name, zoneId, temperature)
      toast.success(`"${name}" guardado`)
    } catch (err) { toast.error('Error: ' + err.message) }
  }

  const handleFinish = async () => {
    try { await finishRound(); toast.success('¡Ronda completada!') }
    catch (err) { toast.error('Error: ' + err.message) }
  }

  if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>
  if (aquariumsError) return <p className="text-alert text-center py-8 text-sm">{aquariumsError}</p>

  if (!activeRound) {
    return (
      <div className="flex flex-col gap-6 py-8 items-center text-center">
        <div>
          <h1 className="text-2xl font-bold text-text">Nueva Ronda</h1>
          <p className="text-muted mt-1">{flatItems.length} elementos activos</p>
        </div>
        <Button onClick={handleStart} className="w-full max-w-xs py-5 text-lg">▶ Iniciar ronda</Button>
      </div>
    )
  }

  const currentItem = currentIndex !== null ? items[currentIndex] : null
  const completedCount = Object.keys(readings).length

  return (
    <div className="flex flex-col gap-4">
      <SuccessAnimation visible={showSuccess} />
      <RoundProgress completed={completedCount} total={items.length} manualCount={manualCount} />

      {currentItem ? (
        <>
          <NavigationButtons
            hasPrev={currentIndex > 0} hasNext={currentIndex < items.length - 1}
            onPrev={() => useRoundStore.getState().setCurrentIndex(currentIndex - 1)}
            onNext={() => useRoundStore.getState().setCurrentIndex(currentIndex + 1)}
          />
          {currentItem._type === 'counter' ? (
            <CounterInput
              key={currentItem.id}
              counter={currentItem}
              onSave={handleSave}
              onCancel={() => useRoundStore.getState().setCurrentIndex(null)}
              isSaving={isSaving}
            />
          ) : (
            <TempInput
              key={currentItem.id}
              aquarium={currentItem}
              onSave={handleSave}
              onCancel={() => useRoundStore.getState().setCurrentIndex(null)}
              isSaving={isSaving}
            />
          )}
        </>
      ) : (
        <>
          <Button
            onClick={handleFinish}
            variant={completedCount === items.length ? 'success' : 'ghost'}
            className="w-full py-4"
          >
            {completedCount === items.length
              ? '✓ Finalizar ronda'
              : `Finalizar ronda (${items.length - completedCount} pendientes)`}
          </Button>
          <AquariumList
            grouped={groupedWithIndex}
            onSelectAquarium={(index) => useRoundStore.getState().setCurrentIndex(index)}
          />
        </>
      )}

      <Button variant="ghost" onClick={() => setShowManualModal(true)} className="w-full py-3 text-sm">
        + Añadir lectura manual
      </Button>

      {showManualModal && (
        <ManualReadingModal
          zones={zones}
          onSave={handleManualSave}
          onClose={() => setShowManualModal(false)}
        />
      )}
    </div>
  )
}
