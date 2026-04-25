import { request } from '@/api/client'

export type MnistPersonalWeightsResponse = {
  exists: boolean
  weightsJson: string | null
  bestAccuracy: number | null
  updatedAt: string | null
}

export type SaveMnistPersonalWeightsPayload = {
  weightsJson: string
  bestAccuracy: number | null
}

export type SaveMnistPersonalWeightsResponse = {
  personalWeightsId: number
}

export async function fetchMnistPersonalWeights(): Promise<MnistPersonalWeightsResponse> {
  return request<MnistPersonalWeightsResponse>('/mnist/personal-weights')
}

export async function saveMnistPersonalWeights(
  payload: SaveMnistPersonalWeightsPayload,
): Promise<SaveMnistPersonalWeightsResponse> {
  validateWeightsJson(payload.weightsJson)

  return request<SaveMnistPersonalWeightsResponse>('/mnist/personal-weights', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

function validateWeightsJson(weightsJson: string) {
  try {
    JSON.parse(weightsJson)
  } catch {
    throw new Error('Invalid MNIST weights JSON')
  }
}
