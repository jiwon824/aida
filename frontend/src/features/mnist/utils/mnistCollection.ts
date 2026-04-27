import type { MnistMode, MnistSample } from '../types'

type MnistCollectionProgressParams = {
  collected: MnistSample[]
  gallerySamples: MnistSample[]
  mode: MnistMode
}

export function getMnistCollectionSamplesForProgress({
  collected,
  gallerySamples,
  mode,
}: MnistCollectionProgressParams) {
  if (mode === 'tutorial') {
    return collected
  }

  return gallerySamples.length > 0 ? gallerySamples : collected
}

export function getMnistCollectionSamplesForGallery({
  collected,
  gallerySamples,
  mode,
}: MnistCollectionProgressParams) {
  if (mode === 'tutorial') {
    return collected
  }

  return gallerySamples
}
