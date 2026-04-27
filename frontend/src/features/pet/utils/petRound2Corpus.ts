import type { DatasetItem } from './datasetLoader'
import type { Round2ReplayConfig } from './petRoundConfig'

export interface WeightedDatasetItem extends DatasetItem {
  classKey: string
  trainingWeight: number
  sourceSplit: 'train_stage2' | 'train_stage1_replay'
}

export interface Round2CorpusMeta {
  stage2Count: number
  replayCount: number
  effectiveStage2Weight: number
  effectiveReplayWeight: number
}

export interface Round2CorpusBuildResult {
  corpus: WeightedDatasetItem[]
  meta: Round2CorpusMeta
}

export function toClassKey(item: Pick<DatasetItem, 'label'>): string {
  return item.label === 0 ? 'cat' : 'dog'
}

function isLabeled(item: DatasetItem): boolean {
  return item.label === 0 || item.label === 1
}

function sortCorpus<T extends { classKey: string; path: string }>(items: T[]): T[] {
  return [...items].sort((left, right) => {
    const classKeyOrder = left.classKey.localeCompare(right.classKey)
    if (classKeyOrder !== 0) return classKeyOrder
    return left.path.localeCompare(right.path)
  })
}

export function buildRound2Corpus(
  stage1Items: DatasetItem[],
  stage2Items: DatasetItem[],
  replayConfig: Round2ReplayConfig,
): Round2CorpusBuildResult {
  const stage2Corpus: WeightedDatasetItem[] = sortCorpus(
    stage2Items
      .filter(isLabeled)
      .map((item) => ({
        ...item,
        classKey: toClassKey(item),
        trainingWeight: replayConfig.stage2Weight,
        sourceSplit: 'train_stage2' as const,
      })),
  )

  const stage1Buckets = stage1Items
    .filter(isLabeled)
    .reduce((map, item) => {
      const key = toClassKey(item)
      const bucket = map.get(key) ?? []
      bucket.push(item)
      map.set(key, bucket)
      return map
    }, new Map<string, DatasetItem[]>())

  const replayCorpus: WeightedDatasetItem[] = sortCorpus(
    [...stage1Buckets.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .flatMap(([, bucket]) =>
        [...bucket]
          .sort((left, right) => left.path.localeCompare(right.path))
          .slice(0, replayConfig.replayCapPerClassKey)
          .map((item) => ({
            ...item,
            classKey: toClassKey(item),
            trainingWeight: replayConfig.replayWeight,
            sourceSplit: 'train_stage1_replay' as const,
          })),
      ),
  )

  const corpus = [...stage2Corpus, ...replayCorpus]
  return {
    corpus,
    meta: {
      stage2Count: stage2Corpus.length,
      replayCount: replayCorpus.length,
      effectiveStage2Weight: stage2Corpus.length * replayConfig.stage2Weight,
      effectiveReplayWeight: replayCorpus.length * replayConfig.replayWeight,
    },
  }
}

export function toRound2TrainPayload(corpus: WeightedDatasetItem[]): {
  urls: string[]
  labels: number[]
  sampleWeights: number[]
} {
  return {
    urls: corpus.map((item) => item.path),
    labels: corpus.map((item) => item.label),
    sampleWeights: corpus.map((item) => item.trainingWeight),
  }
}
