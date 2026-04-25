/*
 * weightRepository.ts
 * 학습된 Dense 가중치의 영속 저장소.
 * 현재는 IndexedDB 구현. 향후 서버 연동 시 인터페이스(WeightRepository)를
 * 유지한 채로 내부 구현만 HTTP API 호출로 교체하면 된다.
 */

import { openDB, WEIGHTS_STORE } from "./db"

export type Weights = Record<string, number[]>

export interface WeightRepository {
  save(weights: Weights): Promise<void>
  load(): Promise<Weights | null>
  clear(): Promise<void>
}

const WEIGHTS_KEY = "dense_weights"

// IndexedDB 구현체
export const weightRepo: WeightRepository = {
  async save(weights) {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(WEIGHTS_STORE, "readwrite")
      tx.objectStore(WEIGHTS_STORE).put(weights, WEIGHTS_KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  },

  async load() {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(WEIGHTS_STORE, "readonly")
      const req = tx.objectStore(WEIGHTS_STORE).get(WEIGHTS_KEY)
      req.onsuccess = () => resolve((req.result as Weights | undefined) ?? null)
      req.onerror = () => reject(req.error)
    })
  },

  async clear() {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(WEIGHTS_STORE, "readwrite")
      tx.objectStore(WEIGHTS_STORE).delete(WEIGHTS_KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  },
}
