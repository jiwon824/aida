/*
 * db.ts
 * IndexedDB 공통 오픈 로직. 샘플·가중치 저장소가 같은 DB를 공유한다.
 * 저장 구현체(sampleRepository, weightRepository)가 이 함수를 통해 DB에 접근한다.
 */

const DB_NAME = "mnist_db"
const DB_VERSION = 2

export const WEIGHTS_STORE = "weights"
export const SAMPLES_STORE = "samples"

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(WEIGHTS_STORE)) {
        db.createObjectStore(WEIGHTS_STORE)
      }
      if (!db.objectStoreNames.contains(SAMPLES_STORE)) {
        db.createObjectStore(SAMPLES_STORE, { autoIncrement: true, keyPath: "id" })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
