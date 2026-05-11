import { beforeEach, describe, expect, it, vi } from 'vitest'

import { saveMnistImage } from '@/api/mnist'
import { mnistSampleToPngBlob } from '@/features/mnist/utils/mnistSampleImage'
import { createLocalStorageMnistStorage } from './localStorageMnistStorage'
import { addStoredMnistSample, updateStoredMnistSample } from './mnistSampleDb'
import type { MnistSample } from '../types'

vi.mock('@/api/mnist', () => ({
  deleteMnistImage: vi.fn(),
  fetchMnistImages: vi.fn(),
  saveMnistImage: vi.fn(),
}))

vi.mock('@/features/mnist/utils/mnistSampleImage', () => ({
  imageUrlToMnistImageData: vi.fn(),
  mnistSampleToPngBlob: vi.fn(),
}))

vi.mock('./mnistSampleDb', () => ({
  addStoredMnistSample: vi.fn(),
  clearStoredMnistSamples: vi.fn(),
  deleteStoredMnistSample: vi.fn(),
  getStoredMnistSamples: vi.fn(),
  updateStoredMnistSample: vi.fn(),
}))

const saveMnistImageMock = vi.mocked(saveMnistImage)
const mnistSampleToPngBlobMock = vi.mocked(mnistSampleToPngBlob)
const addStoredMnistSampleMock = vi.mocked(addStoredMnistSample)
const updateStoredMnistSampleMock = vi.mocked(updateStoredMnistSample)

function sample(label: number): MnistSample {
  return {
    imageData: new Float32Array(28 * 28),
    label,
    collectedAt: Date.now(),
  }
}

function installLocalStorageMock() {
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, value)
    }),
    removeItem: vi.fn((key: string) => {
      values.delete(key)
    }),
  })
}

describe('localStorageMnistStorage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    installLocalStorageMock()
  })

  it('returns the locally saved sample without waiting for backend image upload', async () => {
    const savedSample = { ...sample(7), id: 'local-sample-1' }
    addStoredMnistSampleMock.mockResolvedValue(savedSample)
    mnistSampleToPngBlobMock.mockResolvedValue(new Blob(['png'], { type: 'image/png' }))
    saveMnistImageMock.mockImplementation(() => new Promise(() => {}))

    const storage = createLocalStorageMnistStorage('user:1')
    const result = await Promise.race([
      storage.addCumulativeSample(sample(7)),
      new Promise<'blocked'>((resolve) => {
        setTimeout(() => resolve('blocked'), 0)
      }),
    ])

    expect(result).toBe(savedSample)
    expect(saveMnistImageMock).toHaveBeenCalled()
    expect(updateStoredMnistSampleMock).not.toHaveBeenCalled()
  })
})
