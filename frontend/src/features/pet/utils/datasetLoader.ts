/**
 * 데이터셋 로더
 *
 * 역할:
 * - JSON 매니페스트를 읽어 학습/테스트 이미지 URL과 라벨을 반환
 * - 1차 편향 데이터셋과 2차 확장 데이터셋을 구분하여 로딩
 */

export interface DatasetItem {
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

/**
 * 1차 편향 데이터셋 매니페스트를 로드한다.
 */
export async function loadBiasedDataset(): Promise<BiasedManifest> {
  const res = await fetch('/data/biased/manifest.json')
  if (!res.ok) throw new Error('편향 데이터셋 매니페스트를 불러올 수 없습니다.')
  return res.json()
}

/**
 * 2차 확장 데이터셋 매니페스트를 로드한다.
 */
export async function loadDiverseDataset(): Promise<DiverseManifest> {
  const res = await fetch('/data/diverse/manifest.json')
  if (!res.ok) throw new Error('확장 데이터셋 매니페스트를 불러올 수 없습니다.')
  return res.json()
}

/**
 * DatasetItem 배열에서 이미지 URL 배열과 라벨 배열을 분리한다.
 */
export function splitUrlsAndLabels(items: DatasetItem[]): {
  urls: string[]
  labels: number[]
} {
  return {
    urls: items.map((i) => i.path),
    labels: items.map((i) => i.label),
  }
}
