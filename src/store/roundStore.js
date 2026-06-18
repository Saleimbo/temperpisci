import { create } from 'zustand'

export const useRoundStore = create((set, get) => ({
  activeRound: null,
  items: [],      // unified array: aquariums + counters with _type field
  readings: {},   // keyed by item.id for both aquariums and counters
  manualCount: 0,
  currentIndex: null,
  showSuccess: false,
  isSaving: false,

  setActiveRound: (round) => set({ activeRound: round }),
  setItems: (items) => set({ items }),
  setCurrentIndex: (index) => set({ currentIndex: index }),
  recordReading: (itemId, reading) =>
    set((state) => ({ readings: { ...state.readings, [itemId]: reading } })),
  addManualReading: () => set((state) => ({ manualCount: state.manualCount + 1 })),
  setShowSuccess: (val) => set({ showSuccess: val }),
  setIsSaving: (val) => set({ isSaving: val }),

  getCompletedCount: () => Object.keys(get().readings).length,

  getNextPendingIndex: (afterIndex) => {
    const { items, readings } = get()
    for (let i = afterIndex + 1; i < items.length; i++) {
      if (!readings[items[i].id]) return i
    }
    for (let i = 0; i <= afterIndex; i++) {
      if (!readings[items[i].id]) return i
    }
    return null
  },

  reset: () => set({ activeRound: null, items: [], readings: {}, manualCount: 0, currentIndex: null, showSuccess: false, isSaving: false }),
}))
