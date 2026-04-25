/*
 * sampleRepository.ts
 * 사용자 샘플(손글씨 이미지 + 라벨)의 영속 저장소.
 * 현재는 IndexedDB 구현. 향후 서버 연동 시 인터페이스(SampleRepository)를
 * 유지한 채로 내부 구현만 HTTP API 호출로 교체하면 된다.
 * mnistEngine.ts는 이 인터페이스만 사용하므로 저장 방식 변경의 영향을 받지 않는다.
 */

import { openDB, SAMPLES_STORE } from "./db"

// 서버 계약과 동일한 형태: imageUrl 하나만 저장
// (processedPixels는 저장하지 않고 학습 시 imageUrl에서 텐서로 변환)
export type StoredSample = {
  id?: number
  label: number
  imageUrl: string  // 업로드 시 base64 data URL, 서버 조회 시 presigned URL
}

export interface SampleRepository {
  add(sample: Omit<StoredSample, "id">): Promise<number>
  getAll(): Promise<StoredSample[]>
  delete(id: number): Promise<void>
  clear(): Promise<void>
}

// IndexedDB 구현체
export const sampleRepo: SampleRepository = {
  async add(sample) {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(SAMPLES_STORE, "readwrite")
      const req = tx.objectStore(SAMPLES_STORE).add(sample)
      req.onsuccess = () => resolve(req.result as number)
      req.onerror = () => reject(req.error)
    })
  },

  async getAll() {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(SAMPLES_STORE, "readonly")
      const req = tx.objectStore(SAMPLES_STORE).getAll()
      req.onsuccess = () => resolve(req.result as StoredSample[])
      req.onerror = () => reject(req.error)
    })
  },

  async delete(id) {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(SAMPLES_STORE, "readwrite")
      tx.objectStore(SAMPLES_STORE).delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  },

  async clear() {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(SAMPLES_STORE, "readwrite")
      tx.objectStore(SAMPLES_STORE).clear()
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  },
}
