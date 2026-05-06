import { request } from '@/api/client'

export interface DatasetItem {
  id: number
  path: string
  label: number
  note?: string
}

export interface BiasedManifest {
  description: string
  classes: string[]
  labelMap: Record<string, number>
  train: DatasetItem[]
  test: DatasetItem[]
}

export interface DiverseManifest {
  description: string
  classes: string[]
  labelMap: Record<string, number>
  additional_train: DatasetItem[]
}

type LocalDatasetItem = Omit<DatasetItem, 'id'>

type LocalBiasedManifest = {
  description: string
  classes: string[]
  labelMap: Record<string, number>
  train: LocalDatasetItem[]
  test: LocalDatasetItem[]
}

type LocalDiverseManifest = {
  description: string
  classes: string[]
  labelMap: Record<string, number>
  additional_train: LocalDatasetItem[]
}

type PetApiSplit = 'train_stage1' | 'test' | 'train_stage2'

interface PetApiImage {
  id: number
  label: 'CAT' | 'DOG'
  split: string
  groupTag: string
  imageUrl: string
  contentType?: string | null
  createdAt?: string | null
  colorTag?: string | null
  backgroundTag?: string | null
}

interface PetApiGroup {
  groupTag: string
  label: 'CAT' | 'DOG'
  requestedCount: number
  images: PetApiImage[]
}

interface PetRandomImagesData {
  split: PetApiSplit
  groups: PetApiGroup[]
}

const LOCAL_BIASED_MANIFEST_PATH = '/data/biased/manifest.json'
const LOCAL_DIVERSE_MANIFEST_PATH = '/data/diverse/manifest.json'

function toLabelIndex(label: string): number {
  const upper = label.toUpperCase()
  if (upper === 'CAT') return 0
  if (upper === 'DOG') return 1
  throw new Error(`Unsupported pet label: ${label}`)
}

function withGeneratedIds(items: LocalDatasetItem[]): DatasetItem[] {
  return items.map((item, index) => ({
    id: index + 1,
    path: item.path,
    label: item.label,
    note: item.note,
  }))
}

function toDatasetItems(groups: PetApiGroup[]): DatasetItem[] {
  const flatImages = groups.flatMap((group) =>
    group.images.map((image) => {
      if (!image.imageUrl) {
        throw new Error('imageUrl is missing in API response.')
      }

      const meta = [image.groupTag, image.colorTag, image.backgroundTag]
        .filter((value): value is string => Boolean(value))
        .join(' / ')

      return {
        id: image.id,
        path: image.imageUrl,
        label: toLabelIndex(image.label),
        note: meta.length > 0 ? meta : undefined,
      }
    }),
  )
  return flatImages
}

async function fetchSplitImages(split: PetApiSplit, sessionId: string): Promise<DatasetItem[]> {
  if (!sessionId || sessionId.trim().length === 0) {
    throw new Error(`sessionId is required to load pet split (${split}).`)
  }

  try {
    const encodedSessionId = encodeURIComponent(sessionId)
    const data = await request<PetRandomImagesData>(`/pet/splits/${split}/images/random?sessionId=${encodedSessionId}`)
    return toDatasetItems(data.groups)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error'
    throw new Error(`Failed to load pet split (${split}): ${message}`)
  }
}

async function fetchLocalManifest<T>(path: string): Promise<T> {
  const response = await fetch(path, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(`Failed to load local pet manifest: ${path}`)
  }

  return response.json() as Promise<T>
}

export async function loadBiasedDataset(sessionId?: string): Promise<BiasedManifest> {
  if (!sessionId) {
    const manifest = await fetchLocalManifest<LocalBiasedManifest>(LOCAL_BIASED_MANIFEST_PATH)
    return {
      ...manifest,
      train: withGeneratedIds(manifest.train),
      test: withGeneratedIds(manifest.test),
    }
  }

  const [train, test] = await Promise.all([
    fetchSplitImages('train_stage1', sessionId),
    fetchSplitImages('test', sessionId),
  ])

  return {
    description: 'API-based biased/train+test pet dataset',
    classes: ['cat', 'dog'],
    labelMap: { cat: 0, dog: 1 },
    train,
    test,
  }
}

export async function loadDiverseDataset(sessionId?: string): Promise<DiverseManifest> {
  if (!sessionId) {
    const manifest = await fetchLocalManifest<LocalDiverseManifest>(LOCAL_DIVERSE_MANIFEST_PATH)
    return {
      ...manifest,
      additional_train: withGeneratedIds(manifest.additional_train),
    }
  }

  const additionalTrain = await fetchSplitImages('train_stage2', sessionId)

  return {
    description: 'API-based diverse/additional_train pet dataset',
    classes: ['cat', 'dog'],
    labelMap: { cat: 0, dog: 1 },
    additional_train: additionalTrain,
  }
}

export function splitUrlsAndLabels(items: DatasetItem[]): {
  urls: string[]
  labels: number[]
} {
  return {
    urls: items.map((i) => i.path),
    labels: items.map((i) => i.label),
  }
}
