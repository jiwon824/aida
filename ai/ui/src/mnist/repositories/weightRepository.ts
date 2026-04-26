/*
 * weightRepository.ts
 * 학습된 Dense 가중치 저장소.
 * 백엔드 API(/api/mnist/personal-weights)를 호출해 DB에 영구 저장한다.
 * 가중치는 JSON 문자열로 직렬화해 weightsJson 필드에 담아 전송한다.
 *
 * 사용 API:
 *   POST /api/mnist/personal-weights   (body: { weightsJson, bestAccuracy? })
 *   GET  /api/mnist/personal-weights   (응답: { exists, weightsJson, ... })
 */

import { request } from "../../api/client"

export type Weights = Record<string, number[]>

export interface WeightRepository {
  save(weights: Weights): Promise<void>
  load(): Promise<Weights | null>
  clear(): Promise<void>
}

type GetWeightsResponse = {
  exists: boolean
  weightsJson: string | null
  bestAccuracy: number | null
  updatedAt: string | null
}

// HTTP 구현체 — 백엔드 API 호출
export const weightRepo: WeightRepository = {
  async save(weights) {
    await request<unknown>("/mnist/personal-weights", {
      method: "POST",
      body: JSON.stringify({
        weightsJson: JSON.stringify(weights),
      }),
    })
  },

  async load() {
    const res = await request<GetWeightsResponse>("/mnist/personal-weights")
    if (!res.exists || !res.weightsJson) return null
    return JSON.parse(res.weightsJson) as Weights
  },

  async clear() {
    // 서버에 가중치 삭제 API가 없으므로 빈 객체로 덮어쓰기
    await request<unknown>("/mnist/personal-weights", {
      method: "POST",
      body: JSON.stringify({ weightsJson: "{}" }),
    })
  },
}
