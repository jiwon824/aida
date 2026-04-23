import './mnist.css'

import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import MnistCollectScreen from '@/features/mnist/components/MnistCollectScreen'
import MnistCompareScreen from '@/features/mnist/components/MnistCompareScreen'
import MnistDrawPanel from '@/features/mnist/components/MnistDrawPanel'
import MnistResultPanel, {
  type MnistPredictionState,
} from '@/features/mnist/components/MnistResultPanel'
import MnistStageIndicator from '@/features/mnist/components/MnistStageIndicator'
import MnistTrainScreen from '@/features/mnist/components/MnistTrainScreen'
import { createMemoryMnistStorage } from '@/features/mnist/storage/memoryMnistStorage'
import { STAGE_ORDER, type MnistSample, type MnistStageId, type MnistTrainSummary } from '@/features/mnist/types'
import { loadMnistModel, predictMnist } from '@/features/mnist/utils/mnistModel'

const defaultPrediction: MnistPredictionState = {
  description: '숫자를 그리면 예측 결과가 여기에 표시됩니다.',
  featuredLabel: '?',
  featuredScore: '대기 중',
  items: [
    { label: '-', score: '--' },
    { label: '-', score: '--' },
    { label: '-', score: '--' },
  ],
  status: 'idle',
  statusLabel: '준비됨',
}

const guideSteps = [
  '마우스나 손가락으로 숫자를 그려보세요.',
  '다시 쓰기로 지운 뒤 다시 입력할 수 있습니다.',
  '그림을 완성한 뒤 예측하기를 누르면 결과가 표시됩니다.',
]

export default function MnistPage() {
  const navigate = useNavigate()
  const storage = useMemo(() => createMemoryMnistStorage(), [])

  const [currentStage, setCurrentStage] = useState<MnistStageId>('baseline-test')
  const [completedStages, setCompletedStages] = useState<Set<MnistStageId>>(new Set())

  const [hasDrawing, setHasDrawing] = useState(false)
  const [isModelReady, setIsModelReady] = useState(false)
  const [isPredicting, setIsPredicting] = useState(false)
  const [prediction, setPrediction] = useState<MnistPredictionState>(defaultPrediction)
  const [testCount, setTestCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    loadMnistModel()
      .then(() => {
        if (cancelled) {
          return
        }

        setIsModelReady(true)
      })
      .catch(() => {
        if (cancelled) {
          return
        }

        setPrediction({
          ...defaultPrediction,
          description: '모델을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.',
          status: 'error',
          statusLabel: '불러오기 실패',
        })
      })

    return () => {
      cancelled = true
    }
  }, [])

  const handleClear = () => {
    setHasDrawing(false)
    setPrediction(defaultPrediction)
  }

  const handlePredict = async (canvas: HTMLCanvasElement) => {
    setIsPredicting(true)
    setPrediction((currentPrediction) => ({
      ...currentPrediction,
      status: 'loading',
      statusLabel: '예측 중',
      description: '그린 숫자를 분석하고 있습니다.',
    }))

    try {
      const result = await predictMnist(canvas)

      if (result.activePixelCount === 0) {
        setPrediction({
          ...defaultPrediction,
          description: '숫자를 먼저 그려주세요.',
          status: 'error',
          statusLabel: '입력 필요',
        })
        return
      }

      const [first, second, third] = result.topCandidates
      setPrediction({
        description: `${first.digit}일 가능성이 가장 높습니다. 아래에서 다른 후보도 확인해보세요.`,
        featuredLabel: first.digit,
        featuredScore: `${(first.score * 100).toFixed(1)}%`,
        items: [first, second, third].map((candidate) => ({
          label: candidate.digit,
          score: `${(candidate.score * 100).toFixed(1)}%`,
        })),
        status: 'success',
        statusLabel: '예측 완료',
      })

      // baseline 또는 retest 기록 저장
      if (currentStage === 'baseline-test') {
        storage.addBaselineRecord({
          predicted: Number(first.digit),
          confidence: first.score,
        })
      } else if (currentStage === 'retest-round1') {
        storage.addEvalRecord(1, {
          predicted: Number(first.digit),
          confidence: first.score,
        })
      } else if (currentStage === 'retest-round2') {
        storage.addEvalRecord(2, {
          predicted: Number(first.digit),
          confidence: first.score,
        })
      }
      setTestCount((prev) => prev + 1)
    } catch {
      setPrediction({
        ...defaultPrediction,
        description: '예측 중 문제가 발생했습니다. 다시 시도해주세요.',
        status: 'error',
        statusLabel: '예측 실패',
      })
    } finally {
      setIsPredicting(false)
    }
  }

  const goToNextStage = () => {
    const currentIndex = STAGE_ORDER.indexOf(currentStage)
    if (currentIndex < STAGE_ORDER.length - 1) {
      setCompletedStages((prev) => new Set([...prev, currentStage]))
      const nextStage = STAGE_ORDER[currentIndex + 1]
      setCurrentStage(nextStage)
      storage.setCurrentStage(nextStage)
      handleClear()
    }
  }

  /** 테스트 화면 (① 멍청이 테스트, ⑤ 1차 재테스트, ⑨ 2차 재테스트) — board 레이아웃 */
  function renderTestScreen() {
    const isBaseline = currentStage === 'baseline-test'
    const isRound2 = currentStage === 'retest-round2'
    const minTests = 3
    const canProceed = testCount >= minTests

    return (
      <>
        <div className="mnist-board">
          <MnistDrawPanel
            guideSteps={guideSteps}
            isModelReady={isModelReady}
            isPredicting={isPredicting}
            onClear={handleClear}
            onDrawChange={setHasDrawing}
            onPredict={handlePredict}
          />

          <section className="mnist-side-column">
            <MnistResultPanel
              prediction={
                hasDrawing
                  ? prediction
                  : {
                      ...prediction,
                      description: '숫자를 그리면 예측 결과가 여기에 표시됩니다.',
                    }
              }
            />
            <article className="mnist-panel mnist-log-panel">
              <div className="mnist-panel-head">
                <div>
                  <h2>{isBaseline ? '멍청이 테스트' : (isRound2 ? '2차 재테스트' : '1차 재테스트')}</h2>
                </div>
                <span className="mnist-badge">테스트 {testCount}회</span>
              </div>

              <div className="mnist-note-card">
                <p>
                  {isBaseline
                    ? '숫자를 그려서 AI가 얼마나 멍청한지 확인해보세요! 최소 3번은 테스트해야 다음으로 넘어갈 수 있어요.'
                    : '학습 후 AI가 얼마나 똑똑해졌는지 다시 테스트해보세요!'}
                </p>
              </div>

              {canProceed && (
                <button
                  type="button"
                  className="btn-confirm mnist-next-button"
                  onClick={() => {
                    setTestCount(0)
                    goToNextStage()
                  }}
                >
                  다음 단계로 →
                </button>
              )}
            </article>
          </section>
        </div>
      </>
    )
  }

  /** 인사이트 화면 (② 왜 멍청할까?, ⑥ 더 똑똑해지려면?) — 센터 패널 */
  function renderInsightScreen() {
    const isRound2 = currentStage === 'insight-round2'

    return (
      <div className="mnist-center-screen">
        <div className="mnist-panel mnist-insight-panel">
          <h2>{isRound2 ? '더 똑똑해지려면? 🤔' : '왜 멍청할까? 🤔'}</h2>
          <p className="mnist-insight-body">
            {isRound2 ? (
              <>
                혹시 AI가 아직도 헷갈려 하는 숫자가 있나요? 🤔<br />
                같은 숫자라도 <strong>크게, 작게, 또는 삐뚤게</strong> 쓰면 AI는 다른 글자라고 착각할 수 있어요.<br />
                이번에는 일부러 더 다양하고 특이한 모양표 숫자를 가르쳐볼까요?
              </>
            ) : (
              <>
                방금 AI가 내가 쓴 숫자를 엉뚱하게 맞혔나요? 🤣<br />
                지금의 AI는 아기처럼 많은 글씨를 본 적이 없어서 그래요!<br />
                여러분이 직접 선생님이 되어 진짜 숫자의 모습을 여러 장 가르쳐 주면 어떨까요?
              </>
            )}
          </p>
          <button
            type="button"
            className="btn-confirm mnist-next-button"
            onClick={goToNextStage}
          >
            다음 단계로 →
          </button>
        </div>
      </div>
    )
  }

  /** 수집 화면 (③ 데이터 수집, ⑦ 추가 수집) — split 레이아웃 */
  function renderCollectScreen() {
    const round: 1 | 2 = currentStage === 'collect-round2' ? 2 : 1
    const roundData = storage.getRoundData(round)

    const handleCollect = (sample: MnistSample) => {
      storage.addSample(round, sample)
      // 리렌더를 위해 커마 콴운터 갱신 (간단한 트릭)
      setTestCount((prev) => prev + 1)
    }

    return (
      <MnistCollectScreen
        collected={roundData.samples}
        isRound2={round === 2}
        onCollect={handleCollect}
        onComplete={() => {
          setTestCount(0)
          goToNextStage()
        }}
      />
    )
  }

  /** 학습 화면 (④ 1차 재학습, ⑧ 2차 재학습) */
  function renderTrainScreen() {
    const round: 1 | 2 = currentStage === 'train-round2' ? 2 : 1
    const roundData = storage.getRoundData(round)
    
    // 2차 학습일 경우 1차와 2차 수집 데이터를 모두 합쳐서 학습
    const trainSamples = round === 2
      ? [...storage.getRoundData(1).samples, ...roundData.samples]
      : roundData.samples

    const handleTrainComplete = (summary: MnistTrainSummary) => {
      storage.setTrainSummary(round, summary)
      goToNextStage()
    }

    return (
      <MnistTrainScreen
        samples={trainSamples}
        isRound2={round === 2}
        onComplete={handleTrainComplete}
      />
    )
  }

  /** 최종 비교 화면 (⑨) */
  function renderCompareScreen() {
    const r1Summary = storage.getRoundData(1).trainSummary
    const r2Summary = storage.getRoundData(2).trainSummary

    return (
      <MnistCompareScreen
        round1Summary={r1Summary}
        round2Summary={r2Summary}
        onFinish={() => {
          navigate('/')
        }}
      />
    )
  }

  function renderCurrentStage() {
    switch (currentStage) {
      case 'baseline-test':
      case 'retest-round1':
      case 'retest-round2':
        return renderTestScreen()
      case 'baseline-insight':
      case 'insight-round2':
        return renderInsightScreen()
      case 'collect-round1':
      case 'collect-round2':
        return renderCollectScreen()
      case 'train-round1':
      case 'train-round2':
        return renderTrainScreen()
      case 'final-compare':
        return renderCompareScreen()
    }
  }

  return (
    <section className="modal-9slice mnist-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">MNIST 숫자 학습소</div>
        <div className="lh-right" />
      </div>

      <MnistStageIndicator
        currentStage={currentStage}
        completedStages={completedStages}
      />

      {renderCurrentStage()}
    </section>
  )
}
