import { request } from '@/api/client'

export type MnistImageListItem = {
  id: number
  label: number
  imageWidth: number
  imageHeight: number
  fileSizeBytes: number
  contentType: string
  imageUrl: string
  createdAt: string
}

export type MnistImageListResponse = {
  items: MnistImageListItem[]
  page: number
  size: number
  hasNext: boolean
}

export type FetchMnistImagesParams = {
  page?: number
  size?: number
  label?: number
}

export type SaveMnistImagePayload = {
  image: Blob
  label: number
}

export type SaveMnistImageResponse = {
  imageId: number
  label: number
  uploadStatus: string
  createdAt: string
}

export type DeleteMnistImageResponse = {
  imageId: number
  deleted: boolean
}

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

export type MnistTrainingStateResponse = {
  trained: boolean
  imageCount: number
  bestAccuracy: number | null
  lastTrainedAt: string | null
}

export type DeleteMnistTrainingStateResponse = {
  deletedImageCount: number
  deletedWeight: boolean
}

export async function fetchMnistImages(
  params: FetchMnistImagesParams = {},
): Promise<MnistImageListResponse> {
  const searchParams = new URLSearchParams()

  if (params.page !== undefined) searchParams.set('page', String(params.page))
  if (params.size !== undefined) searchParams.set('size', String(params.size))
  if (params.label !== undefined) searchParams.set('label', String(params.label))

  const queryString = searchParams.toString()
  return request<MnistImageListResponse>(`/mnist/images${queryString ? `?${queryString}` : ''}`)
}

export async function saveMnistImage(
  payload: SaveMnistImagePayload,
): Promise<SaveMnistImageResponse> {
  const formData = new FormData()
  formData.append('image', payload.image, 'mnist-sample.png')

  return request<SaveMnistImageResponse>(`/mnist/images?label=${payload.label}`, {
    method: 'POST',
    body: formData,
  })
}

export async function deleteMnistImage(imageId: number): Promise<DeleteMnistImageResponse> {
  return request<DeleteMnistImageResponse>(`/mnist/images/${imageId}`, {
    method: 'DELETE',
  })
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

export async function fetchMnistTrainingState(): Promise<MnistTrainingStateResponse> {
  return request<MnistTrainingStateResponse>('/mnist/training-state')
}

export async function resetMnistTrainingState(): Promise<DeleteMnistTrainingStateResponse> {
  return request<DeleteMnistTrainingStateResponse>('/mnist/training-state', {
    method: 'DELETE',
  })
}

function validateWeightsJson(weightsJson: string) {
  try {
    JSON.parse(weightsJson)
  } catch {
    throw new Error('Invalid MNIST weights JSON')
  }
}
