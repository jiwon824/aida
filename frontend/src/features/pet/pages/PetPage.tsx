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
import PetReflectionScreen, { type PetReflectionResult } from '../components/PetReflectionScreen'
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
  canGoBackFromStage,
  getStageIndex,
  getPreviousStage,
  getStageStatusText,
  type PetFlowStage,
} from '../utils/petFlow'
import { getRound2ReplayConfig, type PetRound } from '../utils/petRoundConfig'

const IMAGE_LOAD_CONCURRENCY = 3

export default function PetPage() {
  const navigate = useNavigate()
  const { progress, precomputeFeature, trainModel, predictImages, trainFromEmbeddings, predictFromEmbeddings, resetClassifier } = useModel()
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
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)
  const [fixedTestSetId, setFixedTestSetId] = useState<string | undefined>(undefined)
  const precomputeRequestedRef = useRef<Set<string>>(new Set())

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
  }, [biasedData.length, resetClassifier, resetSecondRound])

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
        const testResponse = await postTestEmbeddings(sessionId, testRound, fixedTestSetId)
        const preds = await predictFromEmbeddings(testResponse.samples)
        const results: PetReflectionResult[] = testResponse.samples.map((sample, i) => {
          const p = preds[i]; const predicted = p[0] > p[1] ? 0 : 1
          const labelIndex = sample.label === 'DOG' ? 1 : 0
          return {
            item: { id: sample.imageId, path: '', label: labelIndex, note: sample.groupTag },
            predicted,
            confidence: Math.max(p[0], p[1]) * 100,
            correct: predicted === labelIndex,
          }
        })
        const acc = results.length ? (results.filter((r) => r.correct).length / results.length) * 100 : 0
        return { results, acc }
      } catch (embeddingError) {
        console.warn('Server test-embeddings failed, falling back to client-side prediction.', embeddingError)
      }
    }

    // 클라이언트 이미지 직접 경로 (fallback)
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

        try {
          const session = await startPetSession('default')
          localSessionId = session.sessionId
          localFixedTestSetId = session.fixedTestSetId
          setSessionId(localSessionId)
          setFixedTestSetId(localFixedTestSetId)
        } catch (error) {
          console.warn('Pet session API is unavailable. Falling back to local dataset manifests.', error)
        }

        const [biasedManifest, diverseManifest] = await Promise.all([
          loadBiasedDataset(localSessionId),
          loadDiverseDataset(localSessionId),
        ])

        if (cancelled) return

        setDatasetError(null)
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
    setBusy(true)
    setStep('training-1')

    try {
      // 서버 임베딩 경로
      if (sessionId) {
        const labeledItems = buildLabeledItems(trainingItems)
        const embeddingResponse = await postRoundEmbeddings(sessionId, 'round1', labeledItems)
        await trainFromEmbeddings(embeddingResponse.trainSamples, { round: 'round1' })
      } else {
        // 클라이언트 이미지 직접 학습 (fallback)
        const { urls, labels } = splitUrlsAndLabels(trainingItems)
        await trainModel(await loadImgs(urls), labels, { round: 'round1' })
      }
      const { results, acc } = await evaluateModel('round1')
      setFirstResults(results)
      setFirstAcc(acc)
      setStep('reflect-1')
    } catch {
      const { results, acc } = buildDemoReflection(testData, 'round1')
      setFirstResults(results)
      setFirstAcc(acc)
      setStep('reflect-1')
    } finally {
      setBusy(false)
    }
  }, [evaluateModel, testData, trainModel, sessionId, buildLabeledItems, trainFromEmbeddings, loadImgs])

  const handleTrainRoundTwo = useCallback(async (firstRoundItems: DatasetItem[], secondRoundItems: DatasetItem[]) => {
    setBusy(true)
    setStep('training-2')
    resetClassifier()

    try {
      // 서버 임베딩 경로: 2차 라벨링 결과를 서버에 보내고 임베딩으로 학습
      if (sessionId) {
        const labeledItems = buildLabeledItems(secondRoundItems)
        const embeddingResponse = await postRoundEmbeddings(sessionId, 'round2', labeledItems)
        await trainFromEmbeddings(embeddingResponse.trainSamples, { round: 'round2' })
      } else {
        // 클라이언트 이미지 직접 학습 (fallback)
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
      setStep('reflect-2')
    } catch {
      const { results, acc } = buildDemoReflection(testData, 'round2')
      setSecondResults(results)
      setSecondAcc(acc)
      setStep('reflect-2')
    } finally {
      setBusy(false)
    }
  }, [evaluateModel, testData, trainModel, resetClassifier, sessionId, buildLabeledItems, trainFromEmbeddings, loadImgs])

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

  const currentBiasedItem = biasedData[biasedIndex] ?? null
  const currentDiverseItem = diverseData[diverseIndex] ?? null
  const displayError = datasetError

  const currentStageIndex = getStageIndex(step)
  const canGoBack = !busy && canGoBackFromStage(step)
  const currentStageChipLabel = step === 'intro'
    ? '실험 시작'
    : PET_FLOW_STEPS[currentStageIndex]?.fullLabel ?? ''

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

  const showBusyOverlay = busy && step !== 'training-1' && step !== 'training-2'
  const introCounts = [
    { value: biasedData.length, label: '1차 라벨링' },
    { value: diverseData.length, label: '2차 라벨링' },
    { value: testData.length, label: '테스트 사진' },
  ]
  const introNotes = [
    {
      title: '1차',
      tone: 'warm',
      icon: 'leaf',
      body: '배경이 치우친 사진으로 먼저 라벨링하고 AI가 잡는 단서를 봐요.',
    },
    {
      title: '2차',
      tone: 'cool',
      icon: 'flower',
      body: '다양한 사진을 더해 다시 학습시키고 결과를 비교해요.',
    },
    {
      title: '포인트',
      tone: 'plain',
      icon: 'bulb',
      body: '숫자뿐 아니라 흔들리는 사진까지 보면 편향이 더 잘 보여요.',
    },
  ]

  return (
    <section className="pet-main">
      <div className={`modal-9slice pet-frame${step === 'intro' ? ' intro-active' : ''}`}>
        {/* label-header: modal-9slice 안에 있어야 absolute 위치 정상 동작 */}
        <div className="label-header">
          <div className="lh-left" />
          <div className="lh-mid">{step === 'intro' ? 'AI 데이터 실험실' : '동물 친구 실험실'}</div>
          <div className="lh-right" />
        </div>

        {/* 내부 콘텐츠 래퍼 — overflow 클리핑은 여기서만  */}
        <div className="pet-inner">
          <PetStageBar
            steps={PET_FLOW_STEPS}
            currentIndex={currentStageIndex}
            statusText={getStageStatusText(step)}
            currentChipLabel={currentStageChipLabel}
            onBack={handleGoBack}
            onHome={handleGoHome}
            canGoBack={canGoBack}
            disabled={busy}
          />

          {displayError && <div className="pet-error">문제가 발생했어요. 페이지를 새로고침 해주세요.</div>}

          <div className="pet-body">
            {step === 'intro' && biasedData.length > 0 && (
              <>
                <div className="pet-top pet-intro-top">
                  <span className="pet-stage-badge pet-intro-stage-badge">사진을 고르고 AI 결과를 비교해요.</span>
                  <h2>사진 순서에 따라 AI 배움이 달라져요</h2>
                  <p className="pet-intro-flow-note"><span className="pet-intro-flow-text"><strong>실험 흐름</strong> 편향 사진으로 먼저 배우고, 다양한 사진을 더해 결과 변화를 비교해요.</span></p>
                </div>

                <div className="pet-intro-shell">
                  <div className="pet-intro-hero-card">
                    <div className="pet-intro-counts">
                      {introCounts.map((item) => (
                        <div key={item.label} className="pet-intro-count-box">
                          <span className="pet-intro-count-text">
                            <strong>{item.value}장</strong>
                            <span>{item.label}</span>
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pet-intro-copy-grid">
                      {introNotes.map((item) => (
                        <article key={item.title} className={`pet-intro-note-card ${item.tone}`}>
                          <div className="pet-intro-note-textbox">
                            <div className="pet-intro-note-head">
                              <span className={`pet-intro-note-icon ${item.icon}`} aria-hidden="true" />
                              <h3>{item.title}</h3>
                            </div>
                            <p>{item.body}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pet-bottom">
                  <button type="button" className="pet-btn" onClick={handleStart} disabled={!biasedData.length}>
                    <span className="pet-btn-label">실험 시작하기</span>
                  </button>
                </div>
              </>
            )}

            {step === 'intro' && biasedData.length === 0 && !datasetError && (
              <div className="pet-center">
                <h2>AI 두뇌를 준비하고 있어요</h2>
                <p>처음에는 조금 시간이 걸려요. 잠시만 기다려 주세요!</p>
                <div className="pet-loader" />
              </div>
            )}

            {step === 'training-1' && (
              <PetTrainingScreen
                round="round1"
                title="AI가 첫 기준을 배우고 있어요"
                description="방금 고른 사진을 보며 고양이와 강아지를 구분하는 단서를 찾고 있어요."
                imageCount={biasedData.length}
                progress={progress}
              />
            )}

            {step === 'training-2' && (
              <PetTrainingScreen
                round="round2"
                title="더 다양한 사진으로 다시 배우는 중이에요"
                description="처음 사진과 새 사진을 함께 보며 배경에 덜 흔들리는 기준을 다시 만들고 있어요."
                imageCount={biasedData.length + diverseData.length}
                progress={progress}
              />
            )}

            {step === 'labeling-1' && (
              <PetLabelingScreen
                stageLabel="1차 라벨링"
                title="사진을 한 장씩 보고 직접 분류해요"
                description="직접 고른 라벨이 AI의 첫인상을 만듭니다. 마지막 장을 고르면 바로 학습이 시작돼요."
                item={currentBiasedItem}
                currentIndex={biasedIndex}
                total={biasedData.length}
                disabled={busy}
                onPick={handleBiasedPick}
              />
            )}

            {step === 'reflect-1' && (
              <PetReflectionScreen
                stageLabel="1차 결과"
                title="첫 번째 시험 결과를 살펴봐요"
                description="처음 학습한 AI가 시험 사진을 어떻게 읽었는지 확인해 보세요. 높은 점수여도 잘못 배운 단서를 따라갔을 수 있어요."
                accuracy={firstAcc}
                results={firstResults}
                currentLabel="1차 시험"
                ctaLabel="2차 라벨링으로 넘어가기"
                onContinue={handleReflectOneContinue}
              />
            )}

            {step === 'labeling-2' && (
              <PetLabelingScreen
                stageLabel="2차 라벨링"
                title="더 다양한 사진도 같은 방식으로 분류해요"
                description="배경과 색이 달라도 같은 기준을 유지해 주세요. 마지막 장을 고르면 전체 데이터를 다시 학습해요."
                item={currentDiverseItem}
                currentIndex={diverseIndex}
                total={diverseData.length}
                disabled={busy}
                onPick={handleDiversePick}
              />
            )}

            {step === 'reflect-2' && (
              <PetReflectionScreen
                stageLabel="최종 반영"
                title="다시 학습한 뒤 결과가 이렇게 바뀌었어요"
                description="같은 시험 사진 기준으로 1차와 2차를 비교해 보세요. 점수보다 어떤 장면에서 덜 흔들렸는지가 더 중요해요."
                accuracy={secondAcc}
                results={secondResults}
                currentLabel="2차 시험"
                comparison={{
                  label: '1차 시험',
                  accuracy: firstAcc,
                  results: firstResults,
                }}
              />
            )}
          </div>

          {showBusyOverlay && <div className="pet-busy">잠시만 기다려 주세요...</div>}
        </div>
      </div>
    </section>
  )
}
