import './mnist.css'

import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import MnistCollectScreen from '@/features/mnist/components/MnistCollectScreen'
import MnistCompareScreen from '@/features/mnist/components/MnistCompareScreen'
import MnistDrawPanel from '@/features/mnist/components/MnistDrawPanel'
import MnistInsightScreen from '@/features/mnist/components/MnistInsightScreen'
import MnistModeSelectScreen from '@/features/mnist/components/MnistModeSelectScreen'
import MnistResultPanel from '@/features/mnist/components/MnistResultPanel'
import MnistStageIndicator from '@/features/mnist/components/MnistStageIndicator'
import MnistTrainScreen from '@/features/mnist/components/MnistTrainScreen'
import { useMnistPredict } from '@/features/mnist/hooks/useMnistPredict'
import { createLocalStorageMnistStorage } from '@/features/mnist/storage/localStorageMnistStorage'
import { STAGE_ORDER, type MnistMode, type MnistSample, type MnistStageId, type MnistTrainSummary } from '@/features/mnist/types'
import { useAuth } from '@/hooks/useAuth'

const guideSteps = [
  '마우스나 손가락으로 숫자를 그려보세요.',
  '다시 쓰기로 지운 뒤 다시 입력할 수 있어요.',
  '그림을 완성한 뒤 예측하기를 누르면 결과가 표시됩니다.',
]

export default function MnistPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const ownerKey = user ? `user:${user.userId}` : 'dev-local'
  const storage = useMemo(() => createLocalStorageMnistStorage(ownerKey), [ownerKey])

  const [showModeSelect, setShowModeSelect] = useState(true)
  const [currentStage, setCurrentStage] = useState<MnistStageId>('baseline-test')
  const [currentMode, setCurrentMode] = useState<MnistMode>('tutorial')
  const [completedStages, setCompletedStages] = useState<Set<MnistStageId>>(new Set())
  const [hasDrawing, setHasDrawing] = useState(false)
  const [testCount, setTestCount] = useState(0)
  const [intendedDigit, setIntendedDigit] = useState<number | null>(null)
  const [tutorialCompleted, setTutorialCompleted] = useState(() => storage.getProgress().tutorialCompleted)
  const [dialog, setDialog] = useState<'locked-challenge' | 'restart-tutorial' | null>(null)
  const [cumulativeSamples, setCumulativeSamples] = useState<MnistSample[]>([])

  const { isModelReady, isPredicting, prediction, handlePredict, resetPrediction } =
    useMnistPredict(storage, currentStage)

  const refreshCumulativeSamples = async () => {
    setCumulativeSamples(await storage.getSamples())
  }

  useEffect(() => {
    const progress = storage.getProgress()

    if (!progress.tutorialCompleted) {
      storage.reset()
      setTutorialCompleted(false)
      setCurrentStage('baseline-test')
      setCurrentMode('tutorial')
      setCompletedStages(new Set())
      setShowModeSelect(true)
      setHasDrawing(false)
      setTestCount(0)
      setIntendedDigit(null)
      setCumulativeSamples([])
      resetPrediction()
      return
    }

    setTutorialCompleted(true)
    setCurrentStage(storage.getCurrentStage())
    setCompletedStages(new Set())
    setShowModeSelect(true)
    void refreshCumulativeSamples()
  }, [storage])

  const goToNextStage = () => {
    const currentIndex = STAGE_ORDER.indexOf(currentStage)
    if (currentIndex < STAGE_ORDER.length - 1) {
      setCompletedStages((prev) => new Set([...prev, currentStage]))
      const nextStage = STAGE_ORDER[currentIndex + 1]
      setCurrentStage(nextStage)
      storage.setCurrentStage(nextStage)
      setHasDrawing(false)
      resetPrediction()
    }
  }

  const resetLearningState = () => {
    storage.reset()
    setCurrentStage('baseline-test')
    setCompletedStages(new Set())
    setHasDrawing(false)
    setTestCount(0)
    setIntendedDigit(null)
    setTutorialCompleted(false)
    setCumulativeSamples([])
    resetPrediction()
  }

  const startTutorial = () => {
    if (!tutorialCompleted) {
      resetLearningState()
      setCurrentMode('tutorial')
      setShowModeSelect(false)
      return
    }

    setCurrentMode('tutorial')
    setShowModeSelect(false)
    setCurrentStage(storage.getCurrentStage())
  }

  const restartTutorial = () => {
    setDialog('restart-tutorial')
  }

  const confirmRestartTutorial = () => {
    resetLearningState()
    setCurrentMode('tutorial')
    setDialog(null)
    setShowModeSelect(false)
  }

  const startChallenge = () => {
    setCurrentMode('challenge')
    setShowModeSelect(false)
    setCurrentStage('collect-round2')
    setCompletedStages(new Set(STAGE_ORDER.slice(0, STAGE_ORDER.indexOf('collect-round2'))))
  }

  function getAiEmotion(): 'idle' | 'thinking' | 'happy' | 'sad' {
    if (prediction.status === 'loading') return 'thinking'
    if (prediction.status === 'success' && intendedDigit !== null) {
      return String(intendedDigit) === prediction.featuredLabel ? 'happy' : 'sad'
    }
    return 'idle'
  }

  function getAiBubbleText(): string {
    if (prediction.status === 'loading') return '흠... 잠깐만요!'
    if (prediction.status === 'success' && intendedDigit !== null) {
      return String(intendedDigit) === prediction.featuredLabel
        ? '맞혔어요! 역시 저죠! 🎉'
        : `${intendedDigit}이었군요... 저는 ${prediction.featuredLabel}인 줄 알았어요. 😅`
    }
    if (prediction.status === 'success') return '어떤 숫자를 그렸나요?'
    if (prediction.status === 'error') return '앗, 다시 그려볼까요?'
    return '숫자를 그려주세요!'
  }

  function renderTestScreen() {
    const isBaseline = currentStage === 'baseline-test'
    const isRound2 = currentStage === 'retest-round2'
    const canProceed = testCount >= 3

    return (
      <div className="mnist-board">
        <MnistDrawPanel
          guideSteps={guideSteps}
          isModelReady={isModelReady}
          isPredicting={isPredicting}
          onClear={() => { setHasDrawing(false); resetPrediction(); setIntendedDigit(null) }}
          onDrawChange={(drawing) => { setHasDrawing(drawing); if (drawing) setIntendedDigit(null) }}
          onPredict={async (canvas) => { setIntendedDigit(null); const recorded = await handlePredict(canvas); if (recorded) setTestCount((prev) => prev + 1) }}
        />

        <section className="mnist-side-column">
          <MnistResultPanel
            prediction={
              hasDrawing
                ? prediction
                : { ...prediction, description: '숫자를 그리면 예측 결과가 여기에 표시됩니다.' }
            }
          />
          <article className="mnist-panel mnist-log-panel">
            <div className="mnist-panel-head">
              <div>
                <h2>{isBaseline ? '멍청이 테스트' : (isRound2 ? '2차 재테스트' : '1차 재테스트')}</h2>
              </div>
              <span className="mnist-badge">테스트 {testCount}회</span>
            </div>
            <div className="mnist-ai-character">
              <div className={`mnist-ai-sprite ${getAiEmotion()}`} />
              <p className="mnist-ai-bubble">{getAiBubbleText()}</p>
            </div>

            {prediction.status === 'success' ? (
              <div className="mnist-feedback-section">
                <p className="mnist-feedback-prompt">내가 쓴 숫자는?</p>
                <div className="mnist-feedback-numpad">
                  {Array.from({ length: 10 }, (_, d) => (
                    <button
                      key={d}
                      type="button"
                      className={`mnist-feedback-digit${intendedDigit === d ? ' selected' : ''}`}
                      onClick={() => setIntendedDigit(d)}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                {intendedDigit !== null && (
                  <div
                    className={`mnist-feedback-result ${String(intendedDigit) === prediction.featuredLabel ? 'correct' : 'wrong'}`}
                  >
                    {String(intendedDigit) === prediction.featuredLabel
                      ? '✓ AI가 맞혔어요!'
                      : `✗ AI가 틀렸어요! (정답: ${intendedDigit})`}
                  </div>
                )}
              </div>
            ) : (
              <div className="mnist-note-card">
                <p>
                  {isBaseline
                    ? '숫자를 그려서 AI가 얼마나 멍청한지 확인해보세요! 최소 3번은 테스트해야 다음으로 넘어갈 수 있어요.'
                    : '학습 후 AI가 얼마나 똑똑해졌는지 다시 테스트해보세요!'}
                </p>
              </div>
            )}
            {canProceed && (
              <button
                type="button"
                className="btn-confirm mnist-next-button"
                onClick={() => { setTestCount(0); goToNextStage() }}
              >
                다음 단계로 →
              </button>
            )}
          </article>
        </section>
      </div>
    )
  }

  function renderCollectScreen() {
    const round: 1 | 2 = currentStage === 'collect-round2' ? 2 : 1
    const roundData = storage.getRoundData(round)

    const handleCollect = async (sample: MnistSample) => {
      const savedSample = await storage.addCumulativeSample(sample)
      storage.addSample(round, savedSample)
      await refreshCumulativeSamples()
      setTestCount((prev) => prev + 1)
    }

    const handleUpdateSample = async (id: string, patch: Partial<MnistSample>) => {
      await storage.updateSample(id, patch)
      await refreshCumulativeSamples()
    }

    const handleDeleteSample = async (id: string) => {
      await storage.deleteSample(id)
      await refreshCumulativeSamples()
    }

    return (
      <MnistCollectScreen
        collected={roundData.samples}
        gallerySamples={cumulativeSamples}
        isRound2={round === 2}
        mode={currentMode}
        onCollect={handleCollect}
        onUpdateSample={handleUpdateSample}
        onDeleteSample={handleDeleteSample}
        onComplete={() => { setTestCount(0); goToNextStage() }}
      />
    )
  }

  function renderTrainScreen() {
    const round: 1 | 2 = currentStage === 'train-round2' ? 2 : 1
    const roundData = storage.getRoundData(round)
    const trainSamples =
      round === 2
        ? cumulativeSamples
        : (cumulativeSamples.length > 0 ? cumulativeSamples : roundData.samples)

    const handleTrainComplete = (summary: MnistTrainSummary) => {
      storage.setTrainSummary(round, summary)
      goToNextStage()
    }

    return <MnistTrainScreen samples={trainSamples} isRound2={round === 2} onComplete={handleTrainComplete} />
  }

  function renderCurrentStage() {
    if (showModeSelect) {
      return (
        <MnistModeSelectScreen
          tutorialCompleted={tutorialCompleted}
          onStartTutorial={startTutorial}
          onRestartTutorial={restartTutorial}
          onStartChallenge={startChallenge}
          onLockedChallenge={() => setDialog('locked-challenge')}
        />
      )
    }

    switch (currentStage) {
      case 'baseline-test':
      case 'retest-round1':
      case 'retest-round2':
        return renderTestScreen()
      case 'baseline-insight':
      case 'insight-round2':
        return (
          <MnistInsightScreen
            isRound2={currentStage === 'insight-round2'}
            onNext={goToNextStage}
          />
        )
      case 'collect-round1':
      case 'collect-round2':
        return renderCollectScreen()
      case 'train-round1':
      case 'train-round2':
        return renderTrainScreen()
      case 'final-compare': {
        const r1Summary = storage.getRoundData(1).trainSummary
        const r2Summary = storage.getRoundData(2).trainSummary
        return (
          <MnistCompareScreen
            round1Summary={r1Summary}
            round2Summary={r2Summary}
            onFinish={() => {
              storage.markTutorialCompleted()
              setTutorialCompleted(true)
              navigate('/home')
            }}
          />
        )
      }
    }
  }

  return (
    <section className="modal-9slice mnist-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">MNIST 숫자 학습소</div>
        <div className="lh-right" />
      </div>

      {!showModeSelect && <MnistStageIndicator currentStage={currentStage} completedStages={completedStages} />}

      {renderCurrentStage()}

      {dialog === 'locked-challenge' && (
        <div className="mnist-dialog-backdrop" role="presentation">
          <div className="mnist-dialog" role="dialog" aria-modal="true">
            <h2>아직 열리지 않았어요</h2>
            <p>처음 배우기 단계를 끝내면 도전 모드에 들어갈 수 있어요.</p>
            <button type="button" className="btn-confirm mnist-next-button" onClick={() => setDialog(null)}>
              확인
            </button>
          </div>
        </div>
      )}

      {dialog === 'restart-tutorial' && (
        <div className="mnist-dialog-backdrop" role="presentation">
          <div className="mnist-dialog" role="dialog" aria-modal="true">
            <h2>처음부터 다시 할까요?</h2>
            <p>지금까지 모은 손글씨와 학습 기록이 사라져요.</p>
            <div className="mnist-dialog-actions">
              <button type="button" className="btn-confirm blue mnist-next-button" onClick={() => setDialog(null)}>
                아니요
              </button>
              <button type="button" className="btn-confirm mnist-next-button" onClick={confirmRestartTutorial}>
                다시 시작
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
