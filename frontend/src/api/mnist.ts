/**
 * MNIST 실험 결과 서버 저장 API
 *
 * TODO: BE /api/mnist 엔드포인트 완성 후 구현 예정.
 * 현재는 타입과 함수 시그니처만 정의한다.
 */

import type { MnistTrainSummary } from '@/features/mnist/types'

export type MnistExperimentPayload = {
  round1Summary: MnistTrainSummary | null
  round2Summary: MnistTrainSummary | null
  completedAt: number
}

/** 실험 결과를 서버에 저장한다. */
export async function saveMnistExperiment(_payload: MnistExperimentPayload): Promise<void> {
  // TODO: implement
  // await apiFetch('POST', '/mnist/experiments', payload)
}

/** 사용자의 MNIST 실험 이력을 조회한다. */
export async function fetchMnistExperiments(): Promise<MnistExperimentPayload[]> {
  // TODO: implement
  // return apiFetch('GET', '/mnist/experiments')
  return []
}
