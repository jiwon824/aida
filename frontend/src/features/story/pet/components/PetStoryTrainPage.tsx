import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { type RoundEmbeddingLabeledItem, type PetLabel } from '@/api/pet'
import PetLabelingScreen from '@/features/pet/components/PetLabelingScreen'
import PetReflectionScreen, { type PetReflectionResult } from '@/features/pet/components/PetReflectionScreen'
import PetStageBar from '@/features/pet/components/PetStageBar'
import PetTrainingScreen from '@/features/pet/components/PetTrainingScreen'
import useModel from '@/features/pet/hooks/useModel'
import {
  buildRound2Corpus,
  toRound2TrainPayload,
} from '@/features/pet/utils/petRound2Corpus'
import {
  PET_FLOW_STEPS,
  getStageIndex,
  getStageStatusText,
  type PetFlowStage,
} from '@/features/pet/utils/petFlow'
import { getRound2ReplayConfig, type PetRound } from '@/features/pet/utils/petRoundConfig'
import {
  splitUrlsAndLabels,
  type DatasetItem,
} from '@/features/pet/utils/datasetLoader'
import { buildDemoReflection } from '@/features/pet/utils/petDemoFallback'
import {
  shouldRedirectToLogin,
  shouldResetStoryPetSession,
  requestStoryPetRound,
} from '../services/petStoryBridge'
import {
  usePetStorySession,
  usePetStorySessionDispatch,
} from '../state/petStorySessionStore'

const IMAGE_LOAD_CONCURRENCY = 3

type StoryTrainPhase = 'round1' | 'round2'

interface PetStoryTrainPageProps {
  phase: StoryTrainPhase
}

function getTrainingStep(phase: StoryTrainPhase): PetFlowStage {
  return phase === 'round1' ? 'training-1' : 'training-2'
}

function normalizeStepForPhase(step: PetFlowStage, phase: StoryTrainPhase): PetFlowStage {
  if (phase === 'round1') {
    return getStageIndex(step) <= getStageIndex('reflect-1') ? step : 'reflect-1'
  }

  return getStageIndex(step) >= getStageIndex('labeling-2') ? step : 'labeling-2'
}

export default function PetStoryTrainPage({ phase }: PetStoryTrainPageProps) {
  const navigate = useNavigate()
  const storySession = usePetStorySession()
  const dispatch = usePetStorySessionDispatch()
  const { progress, precomputeFeature, trainModel, predictImages, trainFromEmbeddings, predictFromEmbeddings, resetClassifier } = useModel()
  const [busy, setBusy] = useState(false)
  const precomputeRequestedRef = useRef<Set<string>>(new Set())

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

    try {
      const bridgeResult = await requestStoryPetRound(
        storySession.sessionId,
        storySession.fixedTestSetId,
        'round1',
        buildLabeledItems(trainingItems),
      )

      if (bridgeResult) {
        await trainFromEmbeddings(bridgeResult.embeddings.trainSamples, { round: 'round1' })
        const predictions = await predictFromEmbeddings(bridgeResult.testEmbeddings.samples)
        const evaluated = buildReflectionFromPredictions(storySession.testData, predictions)
        dispatch({ type: 'set-round1-outcome', results: evaluated.results, accuracy: evaluated.accuracy })
        return
      }

      const { urls, labels } = splitUrlsAndLabels(trainingItems)
      await trainModel(await loadImgs(urls), labels, { round: 'round1' })
      const evaluated = await evaluateClientModel('round1')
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
    storySession.fixedTestSetId,
    storySession.sessionId,
    storySession.testData,
    trainFromEmbeddings,
    trainModel,
  ])

  const handleTrainRoundTwo = useCallback(async (firstRoundItems: DatasetItem[], secondRoundItems: DatasetItem[]) => {
    setBusy(true)
    dispatch({ type: 'set-step', step: 'training-2' })
    resetClassifier()

    try {
      const bridgeResult = await requestStoryPetRound(
        storySession.sessionId,
        storySession.fixedTestSetId,
        'round2',
        buildLabeledItems(secondRoundItems),
      )

      if (bridgeResult) {
        await trainFromEmbeddings(bridgeResult.embeddings.trainSamples, { round: 'round2' })
        const predictions = await predictFromEmbeddings(bridgeResult.testEmbeddings.samples)
        const evaluated = buildReflectionFromPredictions(storySession.testData, predictions)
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
    storySession.fixedTestSetId,
    storySession.sessionId,
    storySession.testData,
    trainFromEmbeddings,
    trainModel,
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
  const currentRound1Item = storySession.biasedData[round1Index] ?? null
  const currentRound2Item = storySession.diverseData[round2Index] ?? null
  const currentStageIndex = getStageIndex(currentStep)
  const currentStageChipLabel = PET_FLOW_STEPS[currentStageIndex]?.fullLabel ?? ''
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

  const handleTempSkipToDiscovery = useCallback(() => {
    if (phase !== 'round1' || busy) return

    if (storySession.round1Results.length === 0) {
      const fallback = buildDemoReflection(storySession.testData, 'round1')
      dispatch({ type: 'set-round1-outcome', results: fallback.results, accuracy: fallback.acc })
    }

    navigate('/story/pet/discovery')
  }, [busy, dispatch, navigate, phase, storySession.round1Results.length, storySession.testData])

  const handleRound2Continue = useCallback(() => {
    navigate('/story/pet/complete')
  }, [navigate])

  return (
    <section className="pet-main">
      <div className="modal-9slice pet-frame story-pet-frame">
        <div className="label-header">
          <div className="lh-left" />
          <div className="lh-mid">동물유치원</div>
          <div className="lh-right" />
        </div>

        <div className="pet-inner">
          <PetStageBar
            steps={PET_FLOW_STEPS}
            currentIndex={currentStageIndex}
            statusText={getStageStatusText(currentStep)}
            currentChipLabel={currentStageChipLabel}
            onBack={handleGoBack}
            onHome={handleGoHome}
            canGoBack={canGoBack}
            disabled={busy}
          />

          {storySession.lastError && <div className="pet-error">{storySession.lastError}</div>}

          <div className="pet-body">
            {phase === 'round1' && (
              <div className="pet-bottom">
                <button
                  type="button"
                  className="pet-stage-btn ghost"
                  onClick={handleTempSkipToDiscovery}
                  disabled={busy}
                >
                  임시: Discovery로 이동
                </button>
              </div>
            )}

            {currentStep === 'training-1' && (
              <PetTrainingScreen
                round="round1"
                title="동보 AI가 이름표를 배우고 있어요"
                description="방금 붙인 이름표를 보며 고양이와 강아지를 구분할 힌트를 찾고 있어요."
                imageCount={storySession.biasedData.length}
                progress={progress}
              />
            )}

            {currentStep === 'training-2' && (
              <PetTrainingScreen
                round="round2"
                title="다양한 사진으로 다시 배우는 중이에요"
                description="처음 사진과 새 사진을 함께 보며 배경에 덜 흔들리는 기준을 다시 만들고 있어요."
                imageCount={storySession.biasedData.length + storySession.diverseData.length}
                progress={progress}
              />
            )}

            {currentStep === 'labeling-1' && (
              <PetLabelingScreen
                stageLabel="1차 선택"
                title="사진 속 친구에게 이름표를 붙여요"
                description="마지막 장까지 고르면 동보 AI가 네 이름표를 보고 배워요."
                item={currentRound1Item}
                currentIndex={round1Index}
                total={storySession.biasedData.length}
                disabled={busy}
                onPick={handleRound1Pick}
              />
            )}

            {currentStep === 'reflect-1' && (
              <PetReflectionScreen
                stageLabel="1차 결과"
                title="첫 결과를 마당으로 볼게요"
                description="초록 마당은 맞힌 사진, 빨간 마당은 헷갈린 사진이에요."
                accuracy={storySession.round1Acc}
                results={storySession.round1Results}
                currentLabel="1차 시험"
                ctaLabel="스토리 이어보기"
                onContinue={handleRound1Continue}
              />
            )}

            {currentStep === 'labeling-2' && (
              <PetLabelingScreen
                stageLabel="2차 선택"
                title="다양한 사진에도 이름표를 붙여요"
                description="배경이 달라도 사진 속 친구를 보고 같은 기준으로 골라 주세요."
                item={currentRound2Item}
                currentIndex={round2Index}
                total={storySession.diverseData.length}
                disabled={busy}
                onPick={handleRound2Pick}
              />
            )}

            {currentStep === 'reflect-2' && (
              <PetReflectionScreen
                stageLabel="비교 결과"
                title="두 결과를 바꿔 보며 비교해요"
                description="버튼을 누르면 첫 결과와 두 번째 결과의 마당이 차례대로 바뀌어요."
                accuracy={storySession.round2Acc}
                results={storySession.round2Results}
                currentLabel="2차 시험"
                comparison={{
                  label: '1차 시험',
                  accuracy: storySession.round1Acc,
                  results: storySession.round1Results,
                }}
                ctaLabel="다음 이야기로"
                onContinue={handleRound2Continue}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
