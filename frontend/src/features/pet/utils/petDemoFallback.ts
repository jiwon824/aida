import type { PetReflectionResult } from '../components/PetReflectionScreen'
import type { DatasetItem } from './datasetLoader'
import type { PetRound } from './petRoundConfig'

export function buildDemoReflection(
  testItems: DatasetItem[],
  round: PetRound,
): { results: PetReflectionResult[]; acc: number } {
  const results = testItems.map((item, index) => {
    const shouldMiss = round === 'round1'
          ? index % 3 === 0  
    // ? false
      : testItems.length > 6 && index % 7 === 0
    const predicted = shouldMiss ? (item.label === 0 ? 1 : 0) : item.label
    const correct = predicted === item.label

    return {
      item,
      predicted,
      correct,
      confidence: correct ? (round === 'round2' ? 88 : 76) : 64,
    }
  })

  const acc = results.length
    ? (results.filter((result) => result.correct).length / results.length) * 100
    : 0

  return { results, acc }
}