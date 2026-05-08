/* eslint-disable @typescript-eslint/no-unused-vars */
import type { MnistSample } from '../types'

const DB_NAME = 'aida_mnist_samples'
const DB_VERSION = 2
const SAMPLE_STORE = 'samples'

type StoredMnistSample = MnistSample & { id: string; ownerKey: string }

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
        store.createIndex('ownerKey', 'ownerKey', { unique: false })
      } else {
        const tx = request.transaction
        const store = tx?.objectStore(SAMPLE_STORE)
        if (store && !store.indexNames.contains('ownerKey')) {
          store.createIndex('ownerKey', 'ownerKey', { unique: false })
        }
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

function toMnistSample(sample: StoredMnistSample): MnistSample {
  const { ownerKey: _ownerKey, ...mnistSample } = sample
  return mnistSample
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

export async function getStoredMnistSamples(ownerKey: string): Promise<MnistSample[]> {
  const samples = await withStore<StoredMnistSample[]>('readonly', (store) => store.getAll())
  return samples.filter((sample) => sample.ownerKey === ownerKey).map(toMnistSample)
}

export async function addStoredMnistSample(ownerKey: string, sample: MnistSample): Promise<MnistSample> {
  const nextSample: StoredMnistSample = { ...sample, id: sample.id ?? createSampleId(), ownerKey }
  await withStore<IDBValidKey>('readwrite', (store) => store.put(nextSample))
  return toMnistSample(nextSample)
}

export async function updateStoredMnistSample(
  ownerKey: string,
  id: string,
  patch: Partial<MnistSample>,
): Promise<void> {
  const samples = await getStoredMnistSamples(ownerKey)
  const current = samples.find((sample) => sample.id === id)
  if (!current) return

  const nextSample: StoredMnistSample = {
    ...current,
    ...patch,
    id,
    ownerKey,
    updatedAt: Date.now(),
  }
  await withStore<IDBValidKey>('readwrite', (store) => store.put(nextSample))
}

export async function deleteStoredMnistSample(ownerKey: string, id: string): Promise<void> {
  const samples = await getStoredMnistSamples(ownerKey)
  if (!samples.some((sample) => sample.id === id)) return
  await withStore<undefined>('readwrite', (store) => store.delete(id))
}

export async function clearStoredMnistSamples(ownerKey: string): Promise<void> {
  const samples = await getStoredMnistSamples(ownerKey)
  await Promise.all(samples.map((sample) => sample.id ? deleteStoredMnistSample(ownerKey, sample.id) : Promise.resolve()))
}
