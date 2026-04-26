/*
 * sampleRepository.ts
 * 사용자 샘플(손글씨 이미지 + 라벨) 저장소.
 * 백엔드 API(/api/mnist/images)를 호출해 S3 + DB에 영구 저장한다.
 * mnistEngine.ts는 이 인터페이스만 사용하므로 저장 방식 변경의 영향을 받지 않는다.
 *
 * 사용 API:
 *   POST   /api/mnist/images               (multipart: image, label)
 *   GET    /api/mnist/images?page=&size=   (페이지네이션 응답)
 *   DELETE /api/mnist/images/{imageId}
 */

import { request } from "../../api/client"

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

// 서버 응답 타입
type ImageListItem = {
  id: number
  label: number
  imageWidth: number
  imageHeight: number
  fileSizeBytes: number
  contentType: string
  imageUrl: string  // presigned URL
  createdAt: string
}
type ImageListResponse = {
  items: ImageListItem[]
  page: number
  size: number
  hasNext: boolean
}
type SaveImageResponse = {
  imageId: number
  label: number
  uploadStatus: string
  createdAt: string
}

// base64 data URL → Blob (multipart 업로드용)
async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl)
  return res.blob()
}

// HTTP 구현체 — 백엔드 API 호출
export const sampleRepo: SampleRepository = {
  async add({ label, imageUrl }) {
    const blob = await dataUrlToBlob(imageUrl)
    const form = new FormData()
    form.append("image", blob, "sample.png")
    form.append("label", String(label))

    // multipart 업로드는 label을 query param으로 받음 (Spring @RequestParam)
    const res = await request<SaveImageResponse>(`/mnist/images?label=${label}`, {
      method: "POST",
      body: form,
    })
    return res.imageId
  },

  async getAll() {
    // 모든 페이지를 순회해 누적 (사용자당 최대 1,000장 가정)
    const all: StoredSample[] = []
    let page = 0
    const size = 100

    while (true) {
      const res = await request<ImageListResponse>(
        `/mnist/images?page=${page}&size=${size}`,
      )
      res.items.forEach((it) => {
        all.push({ id: it.id, label: it.label, imageUrl: it.imageUrl })
      })
      if (!res.hasNext) break
      page += 1
    }

    return all
  },

  async delete(id) {
    await request<unknown>(`/mnist/images/${id}`, { method: "DELETE" })
  },

  async clear() {
    // 서버에 일괄 삭제 API가 없으므로 개별 삭제로 처리
    const all = await this.getAll()
    await Promise.all(all.map((s) => s.id !== undefined && this.delete(s.id)))
  },
}
