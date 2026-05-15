/**
 * PetPage — 이미지 분류 편향 체험 학습
 *
 * 현재 버전:
 * - 1차/2차 데이터셋을 사용자가 직접 라벨링
 * - 라벨링 완료 시 자동으로 학습 단계로 전환
 * - 라벨, 모델은 모두 프론트 메모리 상태만 사용
 */
import { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  startPetSession,
  postRoundEmbeddings,
  postTestEmbeddings,
  type RoundEmbeddingLabeledItem,
  type PetLabel,
} from '@/api/pet'
import PetLabelingScreen from '../components/PetLabelingScreen'
import PetIntroScreen from '../components/PetIntroScreen'
import PetSharedBoardLayout from '../components/PetSharedBoardLayout'
import PetReflectionScreen, { type PetReflectionResult } from '../components/PetReflectionScreen'
import PetReflectReadyScreen from '../components/PetReflectReadyScreen'
import PetStageBar from '../components/PetStageBar'
import PetTrainingScreen from '../components/PetTrainingScreen'
import useModel from '../hooks/useModel'
import {
  loadBiasedDataset,
  loadDiverseDataset,
  splitUrlsAndLabels,
  type DatasetItem,
} from '../utils/datasetLoader'
import { buildDemoReflection } from '../utils/petDemoFallback'
import {
  buildRound2Corpus,
  toRound2TrainPayload,
} from '../utils/petRound2Corpus'
import {
  PET_FLOW_STEPS,
  PET_STAGE_PANEL_STEPS,
  canGoBackFromStage,
  getStageIndex,
  getStagePanelIndex,
  getStagePanelState,
  getPreviousStage,
  getStageStatusText,
  type PetFlowStage,
} from '../utils/petFlow'
import { getRound2ReplayConfig, type PetRound } from '../utils/petRoundConfig'
import { getPetFlowCopy, getPetIntroNotesCopy } from '../utils/petFlowCopy'

const IMAGE_LOAD_CONCURRENCY = 3
const TEST_DATA_WAIT_RETRY_COUNT = 6
const TEST_DATA_WAIT_MS = 50
const DEV_LOG = import.meta.env.DEV
const SKEW_WARNING_RATIO = 0.9
const WARNING_TOAST_MS = 3000
const TRAINING_READY_HOLD_MS = {
  'training-1': 4000,
  'training-2': 2000,
} as const

interface LabelSkewInfo {
  total: number
  catCount: number
  dogCount: number
  dominantLabel: 'CAT' | 'DOG'
  dominantRatio: number
  severity: 'single' | 'high'
}

function analyzeLabelSkew(items: DatasetItem[]): LabelSkewInfo | null {
  if (items.length === 0) return null
  const catCount = items.filter((item) => item.label === 0).length
  const dogCount = items.filter((item) => item.label === 1).length
  const total = catCount + dogCount
  if (total === 0) return null

  const dominantIsCat = catCount >= dogCount
  const dominantCount = dominantIsCat ? catCount : dogCount
  const dominantRatio = dominantCount / total

  if (catCount === 0 || dogCount === 0) {
    return {
      total,
      catCount,
      dogCount,
      dominantLabel: dominantIsCat ? 'CAT' : 'DOG',
      dominantRatio,
      severity: 'single',
    }
  }

  if (dominantRatio >= SKEW_WARNING_RATIO) {
    return {
      total,
      catCount,
      dogCount,
      dominantLabel: dominantIsCat ? 'CAT' : 'DOG',
      dominantRatio,
      severity: 'high',
    }
  }

  return null
}

export default function PetPage() {
  const navigate = useNavigate()
  const { progress, precomputeFeature, trainModel, predictImages, trainFromEmbeddings, predictFromEmbeddings, resetClassifier } = useModel()
  const flowCopy = getPetFlowCopy('pet')
  const [step, setStep] = useState<PetFlowStage>('intro')
  const [biasedData, setBiasedData] = useState<DatasetItem[]>([])
  const [testData, setTestData] = useState<DatasetItem[]>([])
  const [diverseData, setDiverseData] = useState<DatasetItem[]>([])
  const [biasedLabels, setBiasedLabels] = useState<Array<number | null>>([])
  const [diverseLabels, setDiverseLabels] = useState<Array<number | null>>([])
  const [biasedIndex, setBiasedIndex] = useState(0)
  const [diverseIndex, setDiverseIndex] = useState(0)
  const [firstResults, setFirstResults] = useState<PetReflectionResult[]>([])
  const [secondResults, setSecondResults] = useState<PetReflectionResult[]>([])
  const [firstAcc, setFirstAcc] = useState(0)
  const [secondAcc, setSecondAcc] = useState(0)
  const [busy, setBusy] = useState(false)
  const [datasetError, setDatasetError] = useState<string | null>(null)
  const [trainingWarning, setTrainingWarning] = useState<string | null>(null)
  const [pendingTrainingReadyStep, setPendingTrainingReadyStep] = useState<'training-1' | 'training-2' | null>(null)
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)
  const [fixedTestSetId, setFixedTestSetId] = useState<string | undefined>(undefined)
  const precomputeRequestedRef = useRef<Set<string>>(new Set())
  const warningTimerRef = useRef<number | null>(null)
  const trainingReadyTimerRef = useRef<number | null>(null)
  const trainingReadyShownRef = useRef<{ training1: boolean; training2: boolean }>({ training1: false, training2: false })

  const showSkewWarning = useCallback((skew: LabelSkewInfo | null) => {
    if (!skew) return
    const message = skew.severity === 'single'
      ? `현재 학습 데이터가 ${skew.dominantLabel} 라벨만 포함되어 있어요. AI가 모든 동물을 같은 종류로 판단할 수 있어요.`
      : '현재 학습 데이터가 한쪽 라벨로 많이 치우쳐 있어요. AI 판단이 한쪽으로 쏠릴 수 있어요.'

    if (warningTimerRef.current) {
      window.clearTimeout(warningTimerRef.current)
    }
    setTrainingWarning(message)
    warningTimerRef.current = window.setTimeout(() => {
      setTrainingWarning(null)
      warningTimerRef.current = null
    }, WARNING_TOAST_MS)
  }, [])

  const resetSecondRound = useCallback(() => {
    setDiverseLabels(new Array(diverseData.length).fill(null))
    setDiverseIndex(0)
    setSecondResults([])
    setSecondAcc(0)
  }, [diverseData.length])

  const resetExperience = useCallback(() => {
    setBiasedLabels(new Array(biasedData.length).fill(null))
    setBiasedIndex(0)
    setFirstResults([])
    setFirstAcc(0)
    resetSecondRound()
    resetClassifier()
    setPendingTrainingReadyStep(null)
    trainingReadyShownRef.current = { training1: false, training2: false }
  }, [biasedData.length, resetClassifier, resetSecondRound])

  const waitForMinimumTrainingReadyDisplay = useCallback(async (
    trainingStep: 'training-1' | 'training-2',
    startedAt: number,
  ) => {
    const elapsed = Date.now() - startedAt
    const remaining = TRAINING_READY_HOLD_MS[trainingStep] - elapsed
    if (remaining <= 0) return
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, remaining)
    })
  }, [])

  const loadModelImage = useCallback(async (url: string): Promise<HTMLImageElement> => {
    const response = await fetch(url, {
      mode: 'cors',
      cache: 'no-store',
    })

    if (!response.ok) {
      const body = await response.text().catch(() => '')
      const detail = body.replace(/\s+/g, ' ').trim().slice(0, 180)
      throw new Error(
        `Failed to fetch model image (${response.status}): ${url}${detail ? ` | ${detail}` : ''}`,
      )
    }

    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)

    return new Promise((resolve, reject) => {
      const img = new Image()
      img.dataset.petSourceKey = url
      img.onload = () => {
        URL.revokeObjectURL(objectUrl)
        resolve(img)
      }
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl)
        reject(new Error(`Failed to decode model image: ${url}`))
      }
      img.src = objectUrl
    })
  }, [])

  const loadImgs = useCallback(
    async (urls: string[]) => {
      if (urls.length === 0) return []

      const images = new Array<HTMLImageElement>(urls.length)
      let cursor = 0

      const worker = async () => {
        while (true) {
          const index = cursor
          cursor += 1
          if (index >= urls.length) break

          images[index] = await loadModelImage(urls[index])
        }
      }

      await Promise.all(
        Array.from(
          { length: Math.min(IMAGE_LOAD_CONCURRENCY, urls.length) },
          worker,
        ),
      )

      return images
    },
    [loadModelImage],
  )

  const applyLabels = useCallback(
    (items: DatasetItem[], labels: Array<number | null>) => items.map((item, index) => ({
      ...item,
      label: labels[index] ?? item.label,
    })),
    [],
  )

  const evaluateModel = useCallback(async (round: PetRound) => {
    const testRound = round === 'round1' ? 'round1_test' as const : 'round2_test' as const

        // 서버 임베딩 경로: sessionId + fixedTestSetId가 있으면 서버에서 테스트 임베딩 조회 후 추론
    if (sessionId && fixedTestSetId) {
      try {
        if (DEV_LOG) {
              console.info(`[PET][테스트] 서버 임베딩 경로로 추론을 시작합니다. (${round})`, {
            sessionId,
            fixedTestSetId,
            testDataCount: testData.length,
          })
        }

        let readyTestData = testData
        if (readyTestData.length === 0) {
          if (DEV_LOG) {
                        console.warn('[PET][테스트] testData가 아직 비어 있어 잠시 대기 후 재확인합니다.')
          }
          for (let retry = 0; retry < TEST_DATA_WAIT_RETRY_COUNT; retry += 1) {
            await new Promise((resolve) => window.setTimeout(resolve, TEST_DATA_WAIT_MS))
            if (testData.length > 0) {
              readyTestData = testData
              break
            }
          }
        }

        const pathById = new Map<number, string>()
        readyTestData.forEach((item) => {
          const normalizedId = Number(item.id)
          if (Number.isFinite(normalizedId) && item.path) {
            pathById.set(normalizedId, item.path)
          }
        })

        const testResponse = await postTestEmbeddings(sessionId, testRound, fixedTestSetId)
        const preds = await predictFromEmbeddings(testResponse.samples)
        let missingPathCount = 0
        const results: PetReflectionResult[] = testResponse.samples.map((sample, i) => {
          const p = preds[i]; const predicted = p[0] > p[1] ? 0 : 1
          const labelIndex = sample.label === 'DOG' ? 1 : 0
          const normalizedDisplayImageId = Number(sample.displayImageId)
          const normalizedImageId = Number(sample.imageId)
          const pathLookupId = Number.isFinite(normalizedDisplayImageId)
            ? normalizedDisplayImageId
            : normalizedImageId
          const resolvedPath = Number.isFinite(pathLookupId)
            ? (pathById.get(pathLookupId) ?? '')
            : ''
          if (!resolvedPath) missingPathCount += 1
          return {
            item: { id: pathLookupId, path: resolvedPath, label: labelIndex, note: sample.groupTag },
            predicted,
            confidence: Math.max(p[0], p[1]) * 100,
            correct: predicted === labelIndex,
          }
        })
        if (DEV_LOG && missingPathCount > 0) {
            console.warn('[PET][테스트] 일부 결과의 이미지 경로 매핑에 실패했습니다.', {
            missingPathCount,
            sampleCount: testResponse.samples.length,
            cachedTestDataCount: readyTestData.length,
          })
        }
        if (DEV_LOG) {
                    console.info(`[PET][테스트] 서버 임베딩 추론이 완료되었습니다. (${round})`, {
            sampleCount: testResponse.samples.length,
            mappedPathCount: testResponse.samples.length - missingPathCount,
            missingPathCount,
          })
        }
        const acc = results.length ? (results.filter((r) => r.correct).length / results.length) * 100 : 0
        return { results, acc }
      } catch (embeddingError) {
        if (DEV_LOG) {
          console.warn('[PET][테스트] 서버 임베딩 경로 실패로 클라이언트 이미지 추론 경로로 전환합니다.', embeddingError)
        }
      }
    }

    if (DEV_LOG) {
            console.info(`[PET][테스트] 클라이언트 이미지 경로로 추론합니다. (${round})`, {
        testDataCount: testData.length,
      })
    }
    const { urls } = splitUrlsAndLabels(testData)
    const imgs = await loadImgs(urls)
    const preds = await predictImages(imgs, { round })
    const results: PetReflectionResult[] = testData.map((item, i) => {
      const p = preds[i]; const predicted = p[0] > p[1] ? 0 : 1
      return { item, predicted, confidence: Math.max(p[0], p[1]) * 100, correct: predicted === item.label }
    })
    const acc = results.length ? (results.filter((r) => r.correct).length / results.length) * 100 : 0
    return { results, acc }
  }, [testData, predictImages, sessionId, fixedTestSetId, predictFromEmbeddings, loadImgs])

  const queuePrecomputeByPath = useCallback((path: string | undefined, round: PetRound) => {
    if (!path) return
    const key = `${round}|${path}`
    if (precomputeRequestedRef.current.has(key)) return

    precomputeRequestedRef.current.add(key)
    void loadModelImage(path)
      .then((img) => precomputeFeature(img, { round }))
      .catch(() => {
        precomputeRequestedRef.current.delete(key)
      })
  }, [loadModelImage, precomputeFeature])

  useEffect(() => {
    if (biasedData.length > 0) return

    let cancelled = false

    const loadDatasets = async () => {
      try {
        let localSessionId: string | undefined
        let localFixedTestSetId: string | undefined
        let localDisplayOrder: Record<string, number[]> | undefined

        try {
          const session = await startPetSession('default')
          localSessionId = session.sessionId
          localFixedTestSetId = session.fixedTestSetId
          localDisplayOrder = session.displayOrder
        } catch (error) {
          console.warn('Pet session API is unavailable. Falling back to local dataset manifests.', error)
        }

        const [biasedManifest, diverseManifest] = await Promise.all([
          loadBiasedDataset(localSessionId, localDisplayOrder),
          loadDiverseDataset(localSessionId, localDisplayOrder),
        ])

        if (cancelled) return

        setDatasetError(null)
        setSessionId(localSessionId)
        setFixedTestSetId(localFixedTestSetId)
        setBiasedData(biasedManifest.train)
        setTestData(biasedManifest.test)
        setDiverseData(diverseManifest.additional_train)
        setBiasedLabels(new Array(biasedManifest.train.length).fill(null))
        setDiverseLabels(new Array(diverseManifest.additional_train.length).fill(null))
        setStep('intro')
      } catch (loadError) {
        if (!cancelled) {
          setDatasetError(
            loadError instanceof Error
              ? loadError.message
              : '데이터셋을 불러오는 중 문제가 발생했습니다.',
          )
        }
      }
    }

    void loadDatasets()

    return () => {
      cancelled = true
    }
  }, [biasedData.length])

  const buildLabeledItems = useCallback((items: DatasetItem[]): RoundEmbeddingLabeledItem[] => {
    return items.map((item) => ({
      displayImageId: item.id,
      label: (item.label === 1 ? 'DOG' : 'CAT') as PetLabel,
    }))
  }, [])

  const handleTrainRoundOne = useCallback(async (trainingItems: DatasetItem[]) => {
    showSkewWarning(analyzeLabelSkew(trainingItems))
    setBusy(true)
    setStep('training-1')
    const trainingStartedAt = Date.now()

    try {
      if (sessionId) {
        if (DEV_LOG) {
          console.info('[PET][학습] 1차 라운드를 서버 임베딩 경로로 학습합니다.', {
            sessionId,
            labeledCount: trainingItems.length,
          })
        }
        const labeledItems = buildLabeledItems(trainingItems)
        const embeddingResponse = await postRoundEmbeddings(sessionId, 'round1', labeledItems)
        await trainFromEmbeddings(embeddingResponse.trainSamples, { round: 'round1' })
      } else {
        if (DEV_LOG) {
            console.warn('[PET][학습] 1차 라운드는 sessionId가 없어 클라이언트 이미지 fallback 학습으로 진행합니다.', {
            labeledCount: trainingItems.length,
          })
        }
        const { urls, labels } = splitUrlsAndLabels(trainingItems)
        await trainModel(await loadImgs(urls), labels, { round: 'round1' })
      }
      const { results, acc } = await evaluateModel('round1')
      setFirstResults(results)
      setFirstAcc(acc)
      await waitForMinimumTrainingReadyDisplay('training-1', trainingStartedAt)
      setStep('reflect-1')
    } catch (error) {
      if (DEV_LOG) {
        console.error('[PET][학습] 1차 라운드 처리 중 오류가 발생해 데모 결과로 대체합니다.', error)
      }
      const { results, acc } = buildDemoReflection(testData, 'round1')
      setFirstResults(results)
      setFirstAcc(acc)
      await waitForMinimumTrainingReadyDisplay('training-1', trainingStartedAt)
      setStep('reflect-1')
    } finally {
      setBusy(false)
    }
  }, [evaluateModel, testData, trainModel, sessionId, buildLabeledItems, trainFromEmbeddings, loadImgs, showSkewWarning, waitForMinimumTrainingReadyDisplay])

  const handleTrainRoundTwo = useCallback(async (firstRoundItems: DatasetItem[], secondRoundItems: DatasetItem[]) => {
    showSkewWarning(analyzeLabelSkew([...firstRoundItems, ...secondRoundItems]))
    setBusy(true)
    setStep('training-2')
    const trainingStartedAt = Date.now()
    resetClassifier()

    try {
      if (sessionId) {
        if (DEV_LOG) {
                      console.info('[PET][학습] 2차 라운드를 서버 임베딩 경로로 학습합니다.', {
            sessionId,
            labeledCount: secondRoundItems.length,
          })
        }
        const labeledItems = buildLabeledItems(secondRoundItems)
        const embeddingResponse = await postRoundEmbeddings(sessionId, 'round2', labeledItems)
        await trainFromEmbeddings(embeddingResponse.trainSamples, { round: 'round2' })
      } else {
        if (DEV_LOG) {
            console.warn('[PET][학습] 2차 라운드는 sessionId가 없어 클라이언트 이미지 fallback 학습으로 진행합니다.', {
            firstRoundCount: firstRoundItems.length,
            secondRoundCount: secondRoundItems.length,
          })
        }
        const replayConfig = getRound2ReplayConfig()
        const { corpus } = buildRound2Corpus(firstRoundItems, secondRoundItems, replayConfig)
        if (corpus.length === 0) {
          throw new Error('2차 학습 코퍼스가 비어 있습니다.')
        }
        const { urls, labels, sampleWeights } = toRound2TrainPayload(corpus)
        await trainModel(await loadImgs(urls), labels, {
          round: 'round2',
          sampleWeights,
        })
      }
      const { results, acc } = await evaluateModel('round2')
      setSecondResults(results)
      setSecondAcc(acc)
      await waitForMinimumTrainingReadyDisplay('training-2', trainingStartedAt)
      setStep('reflect-2')
    } catch (error) {
      if (DEV_LOG) {
        console.error('[PET][학습] 2차 라운드 처리 중 오류가 발생해 데모 결과로 대체합니다.', error)
      }
      const { results, acc } = buildDemoReflection(testData, 'round2')
      setSecondResults(results)
      setSecondAcc(acc)
      await waitForMinimumTrainingReadyDisplay('training-2', trainingStartedAt)
      setStep('reflect-2')
    } finally {
      setBusy(false)
    }
  }, [evaluateModel, testData, trainModel, resetClassifier, sessionId, buildLabeledItems, trainFromEmbeddings, loadImgs, showSkewWarning, waitForMinimumTrainingReadyDisplay])

  const handleBiasedPick = useCallback((label: number) => {
    if (busy || !biasedData.length) return

    const currentItem = biasedData[biasedIndex]
    const nextItem = biasedData[biasedIndex + 1]
    queuePrecomputeByPath(currentItem?.path, 'round1')
    queuePrecomputeByPath(nextItem?.path, 'round1')

    const nextLabels = [...biasedLabels]
    nextLabels[biasedIndex] = label
    setBiasedLabels(nextLabels)

    if (biasedIndex >= biasedData.length - 1) {
      void handleTrainRoundOne(applyLabels(biasedData, nextLabels))
      return
    }

    setBiasedIndex((prev) => prev + 1)
  }, [busy, biasedData, biasedLabels, biasedIndex, handleTrainRoundOne, applyLabels, queuePrecomputeByPath])

  const handleDiversePick = useCallback((label: number) => {
    if (busy || !diverseData.length) return

    const currentItem = diverseData[diverseIndex]
    const nextItem = diverseData[diverseIndex + 1]
    queuePrecomputeByPath(currentItem?.path, 'round2')
    queuePrecomputeByPath(nextItem?.path, 'round2')

    const nextLabels = [...diverseLabels]
    nextLabels[diverseIndex] = label
    setDiverseLabels(nextLabels)

    if (diverseIndex >= diverseData.length - 1) {
      void handleTrainRoundTwo(
        applyLabels(biasedData, biasedLabels),
        applyLabels(diverseData, nextLabels),
      )
      return
    }

    setDiverseIndex((prev) => prev + 1)
  }, [busy, diverseData, diverseLabels, diverseIndex, biasedData, biasedLabels, handleTrainRoundTwo, applyLabels, queuePrecomputeByPath])

  useEffect(() => {
    if (busy) return
    if (step !== 'labeling-1' && step !== 'labeling-2') return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        if (step === 'labeling-1') handleBiasedPick(1)
        else handleDiversePick(1)
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        if (step === 'labeling-1') handleBiasedPick(0)
        else handleDiversePick(0)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [step, busy, handleBiasedPick, handleDiversePick])

  useEffect(() => {
    if (step !== 'training-1' && step !== 'training-2') {
      setPendingTrainingReadyStep(null)
      return
    }

    const shownKey = step === 'training-1' ? 'training1' : 'training2'
    if (trainingReadyShownRef.current[shownKey]) return

    trainingReadyShownRef.current[shownKey] = true
    setPendingTrainingReadyStep(step)
    if (trainingReadyTimerRef.current) {
      window.clearTimeout(trainingReadyTimerRef.current)
    }
    const holdMs = TRAINING_READY_HOLD_MS[step]
    trainingReadyTimerRef.current = window.setTimeout(() => {
      setPendingTrainingReadyStep((prev) => (prev === step ? null : prev))
      trainingReadyTimerRef.current = null
    }, holdMs)
  }, [step])

  useEffect(() => {
    return () => {
      if (warningTimerRef.current) {
        window.clearTimeout(warningTimerRef.current)
      }
      if (trainingReadyTimerRef.current) {
        window.clearTimeout(trainingReadyTimerRef.current)
      }
    }
  }, [])

  const currentBiasedItem = biasedData[biasedIndex] ?? null
  const currentDiverseItem = diverseData[diverseIndex] ?? null
  const displayError = datasetError

  const currentStageIndex = getStageIndex(step)
  const isRound2Step = getStageIndex(step) >= getStageIndex('labeling-2')
  const currentPanelIndex = getStagePanelIndex(step)
  const canGoBack = !busy && canGoBackFromStage(step)
  const currentStageChipLabel = step === 'intro'
    ? '실험 시작'
    : PET_STAGE_PANEL_STEPS[currentPanelIndex]?.fullLabel ?? PET_FLOW_STEPS[currentStageIndex]?.fullLabel ?? ''

  const handleGoBack = useCallback(() => {
    if (!canGoBack) return

    const previousStage = getPreviousStage(step)
    if (!previousStage) return

    if (step === 'labeling-2') {
      resetSecondRound()
    }

    setStep(previousStage)
  }, [canGoBack, resetSecondRound, step])

  const handleGoHome = useCallback(() => {
    if (busy) return
    navigate('/home')
  }, [busy, navigate])

  const handleStart = useCallback(() => {
    if (busy || !biasedData.length) return

    resetExperience()
    setStep('labeling-1')
  }, [biasedData.length, busy, resetExperience])

  const handleReflectOneContinue = useCallback(() => {
    resetSecondRound()
    setStep('labeling-2')
  }, [resetSecondRound])

  const handleReflectTwoCompletion = useCallback(() => {
    navigate('/home')
  }, [navigate])

  const handleDevScreenJump = useCallback((screenNo: 1 | 2 | 3) => {
    if (busy) return

    const targetStep: PetFlowStage = (() => {
      if (screenNo === 1) return isRound2Step ? 'labeling-2' : 'labeling-1'
      if (screenNo === 2) return isRound2Step ? 'training-2' : 'training-1'
      return isRound2Step ? 'reflect-2' : 'reflect-1'
    })()

    setStep(targetStep)
  }, [busy, isRound2Step])

  const showBusyOverlay = busy && step !== 'training-1' && step !== 'training-2'
  const introNotes = getPetIntroNotesCopy()

  return (
    <section className="pet-main">
      <PetSharedBoardLayout showHeader={false}>
        <div className="pet-dev-screen-jump" aria-label="개발용 화면 이동">
          <button type="button" className="pet-dev-screen-jump-btn" onClick={() => handleDevScreenJump(1)} disabled={busy}>1</button>
          <button type="button" className="pet-dev-screen-jump-btn" onClick={() => handleDevScreenJump(2)} disabled={busy}>2</button>
          <button type="button" className="pet-dev-screen-jump-btn" onClick={() => handleDevScreenJump(3)} disabled={busy}>3</button>
        </div>
        {/* ── 공통 스테이지 바 (타이틀 바로 아래) ── */}
        <div className="pet-intro-stage-area">
          <PetStageBar
            steps={PET_STAGE_PANEL_STEPS}
            currentIndex={currentPanelIndex}
            statusText={getStageStatusText(step)}
            currentChipLabel={currentStageChipLabel}
            getStepState={(_, index) => getStagePanelState(step, index)}
            onBack={handleGoBack}
            onHome={handleGoHome}
            canGoBack={canGoBack}
            disabled={busy}
          />
        </div>

                {/* ── INTRO: 화면 ── */}
        {step === 'intro' && biasedData.length > 0 && (
          <PetIntroScreen
            onStart={handleStart}
            biasedCount={biasedData.length}
            introNotes={introNotes}
          />
        )}

        {step === 'intro' && biasedData.length === 0 && !datasetError && (
          <div className="pet-center">
           <h2>AI 두뇌를 준비하고 있어요</h2>
            <p>처음에는 조금 시간이 걸려요. 잠시만 기다려 주세요!</p>
            <div className="pet-loader" />
          </div>
        )}

         {/* ── 2~7단계: 공통 콘텐츠 영역 ── */}
        {step !== 'intro' && (
          <div className="pet-intro-content">
            {displayError && <div className="pet-error">문제가 발생했어요. 페이지를 새로고침 해주세요.</div>}
            {trainingWarning && <div className="pet-warning-toast" role="status" aria-live="polite">{trainingWarning}</div>}

            <div className="pet-body">
              {step === 'training-1' && (
                pendingTrainingReadyStep === 'training-1'
                  ? <PetReflectReadyScreen />
                  : (
                    <PetTrainingScreen
                      round="round1"
                      title={flowCopy.training1.title}
                      description={flowCopy.training1.description}
                      imageCount={biasedData.length}
                      progress={progress}
                    />
                  )
              )}

              {step === 'training-2' && (
                pendingTrainingReadyStep === 'training-2'
                  ? <PetReflectReadyScreen />
                  : (
                    <PetTrainingScreen
                      round="round2"
                      title={flowCopy.training2.title}
                      description={flowCopy.training2.description}
                      imageCount={biasedData.length + diverseData.length}
                      progress={progress}
                    />
                  )
              )}

              {step === 'labeling-1' && (
                <PetLabelingScreen
                  stageLabel={flowCopy.labeling1.stageLabel}
                  title={flowCopy.labeling1.title}
                  description={flowCopy.labeling1.description}
                  item={currentBiasedItem}
                  currentIndex={biasedIndex}
                  total={biasedData.length}
                  disabled={busy}
                  onPick={handleBiasedPick}
                />
              )}

              {step === 'reflect-1' && (
                <PetReflectionScreen
                  stageLabel={flowCopy.reflect1.stageLabel}
                  title={flowCopy.reflect1.title}
                  description={flowCopy.reflect1.description}
                  accuracy={firstAcc}
                  results={firstResults}
                  learningData={{
                    title: '1차에서 AI가 먼저 본 사진들',
                    description: '처음에는 이런 사진들 위주로 보고 배워서 특정 색이나 모습에 더 끌릴 수 있어요.',
                    items: biasedData,
                  }}
                  currentLabel={flowCopy.reflect1.currentLabel}
                  ctaLabel={flowCopy.reflect1.ctaLabel}
                  onContinue={handleReflectOneContinue}
                  fallbackItems={testData}
                />
              )}

              {step === 'labeling-2' && (
                <PetLabelingScreen
                  stageLabel={flowCopy.labeling2.stageLabel}
                  title={flowCopy.labeling2.title}
                  description={flowCopy.labeling2.description}
                  item={currentDiverseItem}
                  currentIndex={diverseIndex}
                  total={diverseData.length}
                  disabled={busy}
                  onPick={handleDiversePick}
                />
              )}

              {step === 'reflect-2' && (
                <PetReflectionScreen
                  stageLabel={flowCopy.reflect2.stageLabel}
                  title={flowCopy.reflect2.title}
                  description={flowCopy.reflect2.description}
                  accuracy={secondAcc}
                  results={secondResults}
                  learningData={{
                    title: '2차에서 추가로 본 다양한 사진들',
                    description: '이번에는 색과 배경이 다른 사진을 더 보여줘서 기준을 넓혀 주고 있어요.',
                    items: diverseData,
                  }}
                  comparisonLearningData={{
                    title: '1차에서 AI가 먼저 본 사진들',
                    description: '처음에는 이런 사진들 위주로 보고 배워서 특정 색이나 모습에 더 끌릴 수 있어요.',
                    items: biasedData,
                  }}
                  currentLabel={flowCopy.reflect2.currentLabel}
                  comparison={{
                    label: flowCopy.reflect1.currentLabel,
                    accuracy: firstAcc,
                    results: firstResults,
                  }}
                  fallbackItems={testData}
                  enableCompletionState
                  completionCtaLabel="돌아가기"
                  completionCtaPositionMode="wrap"
                  completionCtaWrapRightGap={140}
                  completionCtaWrapBottomGap={33}
                  onCompletionCta={handleReflectTwoCompletion}
                />
              )}
            </div>

            {showBusyOverlay && <div className="pet-busy">잠시만 기다려 주세요...</div>}
          </div>
        )}
      </PetSharedBoardLayout>
    </section>
  )
}

