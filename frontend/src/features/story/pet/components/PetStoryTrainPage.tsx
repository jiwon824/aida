import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { type RoundEmbeddingLabeledItem, type PetLabel } from '@/api/pet'
import { completeLearningScenario } from '@/api/learningScenarios'
import PetLabelingScreen from '@/features/pet/components/PetLabelingScreen'
import PetReflectionScreen, { type PetReflectionResult } from '@/features/pet/components/PetReflectionScreen'
import PetReflectReadyScreen from '@/features/pet/components/PetReflectReadyScreen'
import PetSharedBoardLayout from '@/features/pet/components/PetSharedBoardLayout'
import PetStageBar from '@/features/pet/components/PetStageBar'
import PetTrainingScreen from '@/features/pet/components/PetTrainingScreen'
import StorySkipButton from '@/features/story/shared/components/StorySkipButton'
import StoryHomeButton from '@/features/story/shared/components/StoryHomeButton'
import useModel from '@/features/pet/hooks/useModel'
import {
  buildRound2Corpus,
  toRound2TrainPayload,
} from '@/features/pet/utils/petRound2Corpus'
import {
  PET_STAGE_PANEL_STEPS,
  getStageIndex,
  getStagePanelIndex,
  getStagePanelState,
  getStageStatusText,
  type PetFlowStage,
} from '@/features/pet/utils/petFlow'
import { getRound2ReplayConfig, type PetRound } from '@/features/pet/utils/petRoundConfig'
import {
  splitUrlsAndLabels,
  type DatasetItem,
} from '@/features/pet/utils/datasetLoader'
import { buildDemoReflection } from '@/features/pet/utils/petDemoFallback'
import { getPetFlowCopy } from '@/features/pet/utils/petFlowCopy'
import {
  TRAIN1_BOT_PORTRAIT_SRC,
  TRAIN1_REFLECTION_DIALOGUE,
  TRAIN2_REFLECTION_DIALOGUE,
  getTrain1SquirrelAnimationFrames,
  getTrain2SquirrelAnimationFrames,
} from '@/features/story/pet/pages/train/trainStoryOverrides'
import {
  shouldRedirectToLogin,
  shouldResetStoryPetSession,
  requestStoryPetRound,
} from '../services/petStoryBridge'
import { resolveStorySkipDestination } from '../../utils/storySkipNavigation'
import {
  usePetStorySession,
  usePetStorySessionDispatch,
} from '../state/petStorySessionStore'
import { useAuth } from '@/hooks/useAuth'

const IMAGE_LOAD_CONCURRENCY = 3
const TRAINING_READY_HOLD_MS = {
  'training-1': 4000,
  'training-2': 2000,
} as const

type StoryTrainPhase = 'round1' | 'round2'

interface PetStoryTrainPageProps {
  phase: StoryTrainPhase
}

function getTrainingStep(phase: StoryTrainPhase): PetFlowStage {
  return phase === 'round1' ? 'training-1' : 'training-2'
}

function normalizeStepForPhase(step: PetFlowStage, phase: StoryTrainPhase): PetFlowStage {
  if (phase === 'round1') {
    if (getStageIndex(step) < getStageIndex('labeling-1')) return 'labeling-1'
    return getStageIndex(step) <= getStageIndex('reflect-1') ? step : 'reflect-1'
  }

  return getStageIndex(step) >= getStageIndex('labeling-2') ? step : 'labeling-2'
}

export default function PetStoryTrainPage({ phase }: PetStoryTrainPageProps) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const storySession = usePetStorySession()
  const dispatch = usePetStorySessionDispatch()
  const { progress, precomputeFeature, trainModel, predictImages, trainFromEmbeddings, predictFromEmbeddings, resetClassifier } = useModel()
  const [busy, setBusy] = useState(false)
  const [pendingTrainingReadyStep, setPendingTrainingReadyStep] = useState<'training-1' | 'training-2' | null>(null)
  const precomputeRequestedRef = useRef<Set<string>>(new Set())
  const trainingReadyTimerRef = useRef<number | null>(null)
  const trainingReadyShownRef = useRef<{ training1: boolean; training2: boolean }>({ training1: false, training2: false })
  const flowCopy = getPetFlowCopy(phase === 'round1' ? 'story-round1' : 'story-round2')
  const playerCharacterId = user?.selectedCharacter?.characterId
  const train1SquirrelAnimationFrames = useMemo(
    () => getTrain1SquirrelAnimationFrames(playerCharacterId),
    [playerCharacterId],
  )
  const train2SquirrelAnimationFrames = useMemo(
    () => getTrain2SquirrelAnimationFrames(playerCharacterId),
    [playerCharacterId],
  )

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

  useEffect(() => {
    const normalizedStep = normalizeStepForPhase(storySession.currentStep, phase)
    if (normalizedStep !== storySession.currentStep) {
      dispatch({ type: 'set-step', step: normalizedStep })
    }
  }, [dispatch, phase, storySession.currentStep])

  const round1Index = useMemo(
    () => storySession.round1Labels.filter((label) => label !== null).length,
    [storySession.round1Labels],
  )
  const round2Index = useMemo(
    () => storySession.round2Labels.filter((label) => label !== null).length,
    [storySession.round2Labels],
  )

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

  const storyImagePathById = useMemo(() => {
    const map = new Map<number, string>()
    const addItems = (items: DatasetItem[]) => {
      for (const item of items) {
        const normalizedId = Number(item.id)
        if (!Number.isFinite(normalizedId) || !item.path) continue
        map.set(normalizedId, item.path)
      }
    }
    addItems(storySession.biasedData)
    addItems(storySession.diverseData)
    addItems(storySession.testData)
    return map
  }, [storySession.biasedData, storySession.diverseData, storySession.testData])

  const resolveModelImageByIds = useCallback(async (...ids: Array<number | undefined>) => {
    for (const rawId of ids) {
      const normalizedId = Number(rawId)
      if (!Number.isFinite(normalizedId)) continue
      const path = storyImagePathById.get(normalizedId)
      if (!path) continue
      try {
        return await loadModelImage(path)
      } catch {
        continue
      }
    }
    return null
  }, [loadModelImage, storyImagePathById])

  const buildLabeledItems = useCallback((items: DatasetItem[]): RoundEmbeddingLabeledItem[] => {
    return items.map((item) => ({
      displayImageId: item.id,
      label: (item.label === 1 ? 'DOG' : 'CAT') as PetLabel,
    }))
  }, [])

  const buildReflectionFromPredictions = useCallback((items: DatasetItem[], preds: number[][]) => {
    const results: PetReflectionResult[] = items.map((item, index) => {
      const prediction = preds[index]
      const predicted = prediction[0] > prediction[1] ? 0 : 1
      return {
        item,
        predicted,
        confidence: Math.max(prediction[0], prediction[1]) * 100,
        correct: predicted === item.label,
      }
    })
    const accuracy = results.length ? (results.filter((item) => item.correct).length / results.length) * 100 : 0

    return { results, accuracy }
  }, [])

  const evaluateClientModel = useCallback(async (round: PetRound) => {
    const { urls } = splitUrlsAndLabels(storySession.testData)
    const imgs = await loadImgs(urls)
    const preds = await predictImages(imgs, { round })
    return buildReflectionFromPredictions(storySession.testData, preds)
  }, [buildReflectionFromPredictions, loadImgs, predictImages, storySession.testData])

  const resetToIntro = useCallback(() => {
    dispatch({ type: 'clear' })
    navigate('/story/pet/intro', { replace: true })
  }, [dispatch, navigate])

  const handleTrainRoundOne = useCallback(async (trainingItems: DatasetItem[]) => {
    setBusy(true)
    dispatch({ type: 'set-step', step: 'training-1' })
    const trainingStartedAt = Date.now()

    try {
      const bridgeResult = await requestStoryPetRound(
        storySession.sessionId,
        storySession.fixedTestSetId,
        'round1',
        buildLabeledItems(trainingItems),
      )

      if (bridgeResult) {
        await trainFromEmbeddings(bridgeResult.embeddings.trainSamples, {
          round: 'round1',
          resolveImageForSample: (sample) => resolveModelImageByIds(sample.displayImageId, sample.sourceImageId),
        })
        const predictions = await predictFromEmbeddings(bridgeResult.testEmbeddings.samples, {
          round: 'round1',
          resolveImageForSample: (sample) => resolveModelImageByIds(sample.displayImageId, sample.imageId),
        })
        const evaluated = buildReflectionFromPredictions(storySession.testData, predictions)
        await waitForMinimumTrainingReadyDisplay('training-1', trainingStartedAt)
        dispatch({ type: 'set-round1-outcome', results: evaluated.results, accuracy: evaluated.accuracy })
        return
      }

      const { urls, labels } = splitUrlsAndLabels(trainingItems)
      await trainModel(await loadImgs(urls), labels, { round: 'round1' })
      const evaluated = await evaluateClientModel('round1')
      await waitForMinimumTrainingReadyDisplay('training-1', trainingStartedAt)
      dispatch({ type: 'set-round1-outcome', results: evaluated.results, accuracy: evaluated.accuracy })
    } catch (error) {
      if (shouldRedirectToLogin(error)) {
        navigate('/login', { replace: true, state: { from: { pathname: '/story/pet/intro' } } })
        return
      }

      if (shouldResetStoryPetSession(error)) {
        resetToIntro()
        return
      }

      const fallback = buildDemoReflection(storySession.testData, 'round1')
      await waitForMinimumTrainingReadyDisplay('training-1', trainingStartedAt)
      dispatch({ type: 'set-round1-outcome', results: fallback.results, accuracy: fallback.acc })
    } finally {
      setBusy(false)
    }
  }, [
    buildLabeledItems,
    buildReflectionFromPredictions,
    dispatch,
    evaluateClientModel,
    loadImgs,
    navigate,
    predictFromEmbeddings,
    resetToIntro,
    resolveModelImageByIds,
    storySession.fixedTestSetId,
    storySession.sessionId,
    storySession.testData,
    trainFromEmbeddings,
    trainModel,
    waitForMinimumTrainingReadyDisplay,
  ])

  const handleTrainRoundTwo = useCallback(async (firstRoundItems: DatasetItem[], secondRoundItems: DatasetItem[]) => {
    setBusy(true)
    dispatch({ type: 'set-step', step: 'training-2' })
    const trainingStartedAt = Date.now()
    resetClassifier()

    try {
      const bridgeResult = await requestStoryPetRound(
        storySession.sessionId,
        storySession.fixedTestSetId,
        'round2',
        buildLabeledItems(secondRoundItems),
      )

      if (bridgeResult) {
        await trainFromEmbeddings(bridgeResult.embeddings.trainSamples, {
          round: 'round2',
          resolveImageForSample: (sample) => resolveModelImageByIds(sample.displayImageId, sample.sourceImageId),
        })
        const predictions = await predictFromEmbeddings(bridgeResult.testEmbeddings.samples, {
          round: 'round2',
          resolveImageForSample: (sample) => resolveModelImageByIds(sample.displayImageId, sample.imageId),
        })
        const evaluated = buildReflectionFromPredictions(storySession.testData, predictions)
        await waitForMinimumTrainingReadyDisplay('training-2', trainingStartedAt)
        dispatch({ type: 'set-round2-outcome', results: evaluated.results, accuracy: evaluated.accuracy })
        return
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

      const evaluated = await evaluateClientModel('round2')
      await waitForMinimumTrainingReadyDisplay('training-2', trainingStartedAt)
      dispatch({ type: 'set-round2-outcome', results: evaluated.results, accuracy: evaluated.accuracy })
    } catch (error) {
      if (shouldRedirectToLogin(error)) {
        navigate('/login', { replace: true, state: { from: { pathname: '/story/pet/intro' } } })
        return
      }

      if (shouldResetStoryPetSession(error)) {
        resetToIntro()
        return
      }

      const fallback = buildDemoReflection(storySession.testData, 'round2')
      await waitForMinimumTrainingReadyDisplay('training-2', trainingStartedAt)
      dispatch({ type: 'set-round2-outcome', results: fallback.results, accuracy: fallback.acc })
    } finally {
      setBusy(false)
    }
  }, [
    buildLabeledItems,
    buildReflectionFromPredictions,
    dispatch,
    evaluateClientModel,
    loadImgs,
    navigate,
    predictFromEmbeddings,
    resetClassifier,
    resetToIntro,
    resolveModelImageByIds,
    storySession.fixedTestSetId,
    storySession.sessionId,
    storySession.testData,
    trainFromEmbeddings,
    trainModel,
    waitForMinimumTrainingReadyDisplay,
  ])

  const handleRound1Pick = useCallback((label: number) => {
    if (busy || !storySession.biasedData.length) return

    const currentItem = storySession.biasedData[round1Index]
    const nextItem = storySession.biasedData[round1Index + 1]
    queuePrecomputeByPath(currentItem?.path, 'round1')
    queuePrecomputeByPath(nextItem?.path, 'round1')

    const nextLabels = [...storySession.round1Labels]
    nextLabels[round1Index] = label
    dispatch({ type: 'set-round1-labels', labels: nextLabels })

    if (round1Index >= storySession.biasedData.length - 1) {
      void handleTrainRoundOne(applyLabels(storySession.biasedData, nextLabels))
    }
  }, [
    applyLabels,
    busy,
    dispatch,
    handleTrainRoundOne,
    queuePrecomputeByPath,
    round1Index,
    storySession.biasedData,
    storySession.round1Labels,
  ])

  const handleRound2Pick = useCallback((label: number) => {
    if (busy || !storySession.diverseData.length) return

    const currentItem = storySession.diverseData[round2Index]
    const nextItem = storySession.diverseData[round2Index + 1]
    queuePrecomputeByPath(currentItem?.path, 'round2')
    queuePrecomputeByPath(nextItem?.path, 'round2')

    const nextLabels = [...storySession.round2Labels]
    nextLabels[round2Index] = label
    dispatch({ type: 'set-round2-labels', labels: nextLabels })

    if (round2Index >= storySession.diverseData.length - 1) {
      void handleTrainRoundTwo(
        applyLabels(storySession.biasedData, storySession.round1Labels),
        applyLabels(storySession.diverseData, nextLabels),
      )
    }
  }, [
    applyLabels,
    busy,
    dispatch,
    handleTrainRoundTwo,
    queuePrecomputeByPath,
    round2Index,
    storySession.biasedData,
    storySession.diverseData,
    storySession.round1Labels,
    storySession.round2Labels,
  ])

  useEffect(() => {
    if (busy) return

    const currentStep = normalizeStepForPhase(storySession.currentStep, phase)
    if (currentStep !== 'labeling-1' && currentStep !== 'labeling-2') return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        if (phase === 'round1') handleRound1Pick(1)
        else handleRound2Pick(1)
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        if (phase === 'round1') handleRound1Pick(0)
        else handleRound2Pick(0)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [busy, handleRound1Pick, handleRound2Pick, phase, storySession.currentStep])

  const currentStep = normalizeStepForPhase(storySession.currentStep, phase)
  useEffect(() => {
    if (currentStep !== 'training-1' && currentStep !== 'training-2') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPendingTrainingReadyStep(null)
      return
    }

    const shownKey = currentStep === 'training-1' ? 'training1' : 'training2'
    if (trainingReadyShownRef.current[shownKey]) return

    trainingReadyShownRef.current[shownKey] = true
    setPendingTrainingReadyStep(currentStep)
    if (trainingReadyTimerRef.current) {
      window.clearTimeout(trainingReadyTimerRef.current)
    }
    const holdMs = TRAINING_READY_HOLD_MS[currentStep]
    trainingReadyTimerRef.current = window.setTimeout(() => {
      setPendingTrainingReadyStep((prev) => (prev === currentStep ? null : prev))
      trainingReadyTimerRef.current = null
    }, holdMs)
  }, [currentStep])

  useEffect(() => {
    return () => {
      if (trainingReadyTimerRef.current) {
        window.clearTimeout(trainingReadyTimerRef.current)
      }
    }
  }, [])
  const currentRound1Item = storySession.biasedData[round1Index] ?? null
  const currentRound2Item = storySession.diverseData[round2Index] ?? null
  const currentPanelIndex = getStagePanelIndex(currentStep)
  const currentStageChipLabel = PET_STAGE_PANEL_STEPS[currentPanelIndex]?.fullLabel ?? ''
  const canGoBack = !busy && currentStep !== getTrainingStep(phase)

  const handleGoBack = useCallback(() => {
    if (!canGoBack) return

    if (phase === 'round1') {
      navigate('/story/pet/intro')
      return
    }

    if (currentStep === 'reflect-2') {
      dispatch({ type: 'reset-round2' })
      return
    }

    navigate('/story/pet/discovery')
  }, [canGoBack, currentStep, dispatch, navigate, phase])

  const handleGoHome = useCallback(() => {
    if (busy) return
    navigate('/story/pet/intro')
  }, [busy, navigate])

  const handleRound1Continue = useCallback(() => {
    navigate('/story/pet/discovery')
  }, [navigate])

  const handleRound2Continue = useCallback(() => {
    navigate('/story/pet/complete')
  }, [navigate])

  const showBusyOverlay = busy && currentStep !== 'training-1' && currentStep !== 'training-2'

  return (
    <section className="pet-main">
      <StoryHomeButton />
      <StorySkipButton
        getDestination={() =>
          resolveStorySkipDestination('PET', completeLearningScenario)
        }
        label="우체국으로 건너뛰기"
      />
      <PetSharedBoardLayout showHeader={false}>
        <div className="pet-intro-stage-area story-pet-stage-area">
          <PetStageBar
            steps={PET_STAGE_PANEL_STEPS}
            currentIndex={currentPanelIndex}
            statusText={getStageStatusText(currentStep)}
            currentChipLabel={currentStageChipLabel}
            showTrack={false}
            getStepState={(_, index) => getStagePanelState(currentStep, index)}
            onBack={handleGoBack}
            onHome={handleGoHome}
            canGoBack={canGoBack}
            disabled={busy}
          />
        </div>

        <div className="pet-intro-content story-pet-train-content">
          {storySession.lastError && <div className="pet-error">{storySession.lastError}</div>}

          <div className="pet-body">
            {currentStep === 'training-1' && (
              pendingTrainingReadyStep === 'training-1'
                ? <PetReflectReadyScreen />
                : (
                  <PetTrainingScreen
                    round="round1"
                    title={flowCopy.training1.title}
                    description={flowCopy.training1.description}
                    imageCount={storySession.biasedData.length}
                    progress={progress}
                  />
                )
            )}

            {currentStep === 'training-2' && (
              pendingTrainingReadyStep === 'training-2'
                ? <PetReflectReadyScreen />
                : (
                  <PetTrainingScreen
                    round="round2"
                    title={flowCopy.training2.title}
                    description={flowCopy.training2.description}
                    imageCount={storySession.biasedData.length + storySession.diverseData.length}
                    progress={progress}
                  />
                )
            )}

            {currentStep === 'labeling-1' && (
              <PetLabelingScreen
                stageLabel={flowCopy.labeling1.stageLabel}
                title={flowCopy.labeling1.title}
                description={flowCopy.labeling1.description}
                item={currentRound1Item}
                currentIndex={round1Index}
                total={storySession.biasedData.length}
                disabled={busy}
                onPick={handleRound1Pick}
              />
            )}

            {currentStep === 'reflect-1' && (
              <div className={phase === 'round1' ? 'story-pet-train1-reflect' : undefined}>
                <PetReflectionScreen
                  stageLabel={flowCopy.reflect1.stageLabel}
                  title={flowCopy.reflect1.title}
                  description={flowCopy.reflect1.description}
                  accuracy={storySession.round1Acc}
                  results={storySession.round1Results}
                  learningData={{
                    title: '1차에서 AI가 먼저 본 사진들',
                    description: '처음에는 이런 사진들 위주로 보고 배워서 특정 색이나 모습에 더 끌릴 수 있어요.',
                    items: storySession.biasedData,
                  }}
                  currentLabel={flowCopy.reflect1.currentLabel}
                  ctaLabel={flowCopy.reflect1.ctaLabel}
                  onContinue={handleRound1Continue}
                  dialogueLinesOverride={phase === 'round1' ? TRAIN1_REFLECTION_DIALOGUE : undefined}
                  leftCharacterAnimationFrames={phase === 'round1' ? train1SquirrelAnimationFrames : undefined}
                  rightCharacterImageSrc={phase === 'round1' ? TRAIN1_BOT_PORTRAIT_SRC : undefined}
                />
              </div>
            )}

            {currentStep === 'labeling-2' && (
              <PetLabelingScreen
                stageLabel={flowCopy.labeling2.stageLabel}
                title={flowCopy.labeling2.title}
                description={flowCopy.labeling2.description}
                item={currentRound2Item}
                currentIndex={round2Index}
                total={storySession.diverseData.length}
                disabled={busy}
                onPick={handleRound2Pick}
              />
            )}

            {currentStep === 'reflect-2' && (
              <div className={phase === 'round2' ? 'story-pet-train1-reflect' : undefined}>
                <PetReflectionScreen
                  stageLabel={flowCopy.reflect2.stageLabel}
                  title={flowCopy.reflect2.title}
                  description={flowCopy.reflect2.description}
                  accuracy={storySession.round2Acc}
                  results={storySession.round2Results}
                  learningData={{
                    title: '2차에서 추가로 본 다양한 사진들',
                    description: '이번에는 색과 배경이 다른 사진을 더 보여줘서 기준을 넓혀 주고 있어요.',
                    items: storySession.diverseData,
                  }}
                  comparisonLearningData={{
                    title: '1차에서 AI가 먼저 본 사진들',
                    description: '처음에는 이런 사진들 위주로 보고 배워서 특정 색이나 모습에 더 끌릴 수 있어요.',
                    items: storySession.biasedData,
                  }}
                  currentLabel={flowCopy.reflect2.currentLabel}
                  comparison={{
                    label: flowCopy.reflect1.currentLabel,
                    accuracy: storySession.round1Acc,
                    results: storySession.round1Results,
                  }}
                  ctaLabel={flowCopy.reflect2.ctaLabel}
                  onContinue={handleRound2Continue}
                  dialogueLinesOverride={phase === 'round2' ? TRAIN2_REFLECTION_DIALOGUE : undefined}
                  leftCharacterAnimationFrames={phase === 'round2' ? train2SquirrelAnimationFrames : undefined}
                  // leftCharacterScale={phase === 'round2' ? 0.9 : undefined}
                />
              </div>
            )}
          </div>

          {showBusyOverlay && <div className="pet-busy">잠시만 기다려 주세요...</div>}
        </div>
      </PetSharedBoardLayout>
    </section>
  )
}
