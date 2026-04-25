import type { MnistSample } from '../types'

const DB_NAME = 'aida_mnist_samples'
const DB_VERSION = 1
const SAMPLE_STORE = 'samples'

type StoredMnistSample = MnistSample & { id: string }

let dbPromise: Promise<IDBDatabase> | null = null

function openMnistSampleDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(SAMPLE_STORE)) {
        const store = db.createObjectStore(SAMPLE_STORE, { keyPath: 'id' })
        store.createIndex('label', 'label', { unique: false })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

  return dbPromise
}

function createSampleId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `mnist-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openMnistSampleDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(SAMPLE_STORE, mode)
        const request = run(tx.objectStore(SAMPLE_STORE))

        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
        tx.onerror = () => reject(tx.error)
      }),
  )
}

export async function getStoredMnistSamples(): Promise<MnistSample[]> {
  return withStore<StoredMnistSample[]>('readonly', (store) => store.getAll())
}

export async function addStoredMnistSample(sample: MnistSample): Promise<MnistSample> {
  const nextSample: StoredMnistSample = { ...sample, id: sample.id ?? createSampleId() }
  await withStore<IDBValidKey>('readwrite', (store) => store.put(nextSample))
  return nextSample
}

export async function updateStoredMnistSample(
  id: string,
  patch: Partial<MnistSample>,
): Promise<void> {
  const samples = await getStoredMnistSamples()
  const current = samples.find((sample) => sample.id === id)
  if (!current) return

  const nextSample: StoredMnistSample = {
    ...current,
    ...patch,
    id,
    updatedAt: Date.now(),
  }
  await withStore<IDBValidKey>('readwrite', (store) => store.put(nextSample))
}

export async function deleteStoredMnistSample(id: string): Promise<void> {
  await withStore<undefined>('readwrite', (store) => store.delete(id))
}

export async function clearStoredMnistSamples(): Promise<void> {
  await withStore<undefined>('readwrite', (store) => store.clear())
}
