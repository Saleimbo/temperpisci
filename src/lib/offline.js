import { openDB } from 'idb'

const DB_NAME = 'temperpisci'
const DB_VERSION = 1
const STORE = 'pending_readings'

let dbPromise = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'localId', autoIncrement: true })
          store.createIndex('synced', 'synced')
        }
      },
    })
  }
  return dbPromise
}

export async function enqueueReading(reading) {
  const db = await getDB()
  await db.add(STORE, { ...reading, synced: false, queuedAt: new Date().toISOString() })
}

export async function getPendingReadings() {
  const db = await getDB()
  return db.getAllFromIndex(STORE, 'synced', false)
}

export async function markSynced(localId) {
  const db = await getDB()
  await db.delete(STORE, localId)
}

export async function getPendingCount() {
  return (await getPendingReadings()).length
}

export async function syncPending(supabase) {
  const pending = await getPendingReadings()
  let synced = 0, failed = 0
  for (const { localId, synced: _synced, queuedAt: _queuedAt, ...payload } of pending) {
    try {
      const { error } = await supabase.from('readings').insert(payload)
      if (error) throw error
      await markSynced(localId)
      synced++
    } catch { failed++ }
  }
  return { synced, failed }
}
