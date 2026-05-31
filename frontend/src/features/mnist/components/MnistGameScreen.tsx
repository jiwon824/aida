import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import {
  predictMnist,
  reloadBaseMnistWeights,
  reloadPersonalWeightsFromServer,
} from '@/features/mnist/utils/mnistModel'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import { useAuth } from '@/hooks/useAuth'

import MnistGameCanvas, { type MnistGameCanvasHandle } from './MnistGameCanvas'
import MnistGameEnvelope, { type MnistGameEnvelopePhase } from './MnistGameEnvelope'
import MnistGameTutorial, {
  MNIST_GAME_TUTORIAL_STEPS,
  type MnistGameTutorialStep,
} from './MnistGameTutorial'

const TUTORIAL_SEEN_KEY_PREFIX = 'aida_mnist_game_tutorial_seen'

type Prediction = {
  digit: string
  confidence: number
}

const LEVEL_CONFIGS = [
  { fallMs: 5100, spawnMs: 2100, maxConcurrent: 3 },
  { fallMs: 4100, spawnMs: 1500, maxConcurrent: 3 },
  { fallMs: 3300, spawnMs: 1100, maxConcurrent: 4 },
  { fallMs: 3000, spawnMs: 780, maxConcurrent: 5 },
  { fallMs: 3000, spawnMs: 780, maxConcurrent: 6 },
  { fallMs: 3000, spawnMs: 780, maxConcurrent: 7 },
  { fallMs: 3000, spawnMs: 780, maxConcurrent: 7 },
  { fallMs: 3000, spawnMs: 780, maxConcurrent: 7 },
]

const MAX_CONCURRENT_CAP = 7
const SCORE_PER_LEVEL = 5
const LEVEL_TOAST_MS = 1500

function getLevelConfig(level: number) {
  if (level <= LEVEL_CONFIGS.length) {
    return LEVEL_CONFIGS[level - 1]
  }
  // 레벨 9 이후: 낙하/스폰과 동시 개수는 마지막 레벨 값을 유지한다.
  const base = LEVEL_CONFIGS[LEVEL_CONFIGS.length - 1]
  const extra = level - LEVEL_CONFIGS.length
  return {
    ...base,
    maxConcurrent: Math.min(MAX_CONCURRENT_CAP, base.maxConcurrent + extra),
  }
}

type FallingEnvelope = {
  id: string
  digit: number
  xPercent: number
  fallDurationMs: number
  phase: MnistGameEnvelopePhase
}

type GameState = 'idle' | 'countdown' | 'playing' | 'gameover'

const INITIAL_LIVES = 3
const COUNTDOWN_SEQUENCE = ['3', '2', '1', '시작!']
const COUNTDOWN_STEP_MS = 800

function createEnvelopeId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `env-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function createEnvelope(fallDurationMs: number): FallingEnvelope {
  return {
    id: createEnvelopeId(),
    digit: Math.floor(Math.random() * 10),
    xPercent: 8 + Math.random() * 84,
    fallDurationMs,
    phase: 'falling',
  }
}

type MnistGameScreenProps = {
  onExit: () => void
  useDefaultModel?: boolean
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function MnistGameScreen({
  onExit: _onExit,
  useDefaultModel = false,
}: MnistGameScreenProps) {
  const { user } = useAuth()
  const { playSFX } = useSFX()
  const tutorialKey = useMemo(
    () => `${TUTORIAL_SEEN_KEY_PREFIX}:${user ? `user:${user.userId}` : 'dev-local'}`,
    [user],
  )
  const [tutorialStep, setTutorialStep] = useState<MnistGameTutorialStep | null>(null)
  const [isModelLoading, setIsModelLoading] = useState(true)

  // 게임은 "AI 학습시키기(챌린지)"에서 저장한 서버 가중치로만 진행한다.
  // 스토리에서 학습이 일어났다면 cachedModel 이 스토리 가중치로 덮여있을 수 있으니
  // 마운트 시 서버 가중치를 강제로 다시 적용한다.
  useEffect(() => {
    let cancelled = false
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsModelLoading(true)
    const reloadModel = useDefaultModel
      ? reloadBaseMnistWeights
      : reloadPersonalWeightsFromServer
    reloadModel()
      .catch(() => {
        /* 실패 시에도 게임 자체는 가능하도록 진행 (cachedModel 유지) */
      })
      .finally(() => {
        if (!cancelled) setIsModelLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [useDefaultModel])
  const skyRef = useRef<HTMLDivElement>(null)
  const canvasSlotRef = useRef<HTMLDivElement>(null)
  const predictionSlotRef = useRef<HTMLDivElement>(null)
  const confidenceRef = useRef<HTMLSpanElement>(null)

  // 첫 진입 시 자동 재생
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && localStorage.getItem(tutorialKey) !== 'true') {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTutorialStep('intro-1')
      }
    } catch {
      // localStorage 접근 실패 시 무시
    }
  }, [tutorialKey])

  const handleTutorialNext = () => {
    if (!tutorialStep) return
    const idx = MNIST_GAME_TUTORIAL_STEPS.indexOf(tutorialStep)
    if (idx < MNIST_GAME_TUTORIAL_STEPS.length - 1) {
      setTutorialStep(MNIST_GAME_TUTORIAL_STEPS[idx + 1])
      return
    }
    try {
      localStorage.setItem(tutorialKey, 'true')
    } catch {
      // ignore
    }
    setTutorialStep(null)
  }

  const handleTutorialSkip = () => {
    try {
      localStorage.setItem(tutorialKey, 'true')
    } catch {
      // ignore
    }
    setTutorialStep(null)
  }

  const handleReplayTutorial = () => {
    setTutorialStep('intro-1')
  }

  const [gameState, setGameState] = useState<GameState>('idle')
  const [lives, setLives] = useState(INITIAL_LIVES)
  const [countdownIndex, setCountdownIndex] = useState(0)
  const [envelopes, setEnvelopes] = useState<FallingEnvelope[]>([])
  const [prediction, setPrediction] = useState<Prediction | null>(null)
  const [isPredicting, setIsPredicting] = useState(false)
  const [score, setScore] = useState(0)
  const [levelToast, setLevelToast] = useState<number | null>(null)

  const level = useMemo(() => Math.floor(score / SCORE_PER_LEVEL) + 1, [score])
  const canvasRef = useRef<MnistGameCanvasHandle>(null)
  const envelopeRefsRef = useRef(new Map<string, HTMLDivElement>())

  const registerEnvelopeRef = useCallback((id: string, element: HTMLDivElement | null) => {
    if (element) {
      envelopeRefsRef.current.set(id, element)
    } else {
      envelopeRefsRef.current.delete(id)
    }
  }, [])

  const config = getLevelConfig(level)
  const { fallMs, spawnMs, maxConcurrent } = config

  // 카운트다운 진행
  useEffect(() => {
    if (gameState !== 'countdown') return

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCountdownIndex(0)
    const timers: ReturnType<typeof setTimeout>[] = []
    for (let i = 1; i < COUNTDOWN_SEQUENCE.length; i += 1) {
      timers.push(setTimeout(() => setCountdownIndex(i), COUNTDOWN_STEP_MS * i))
    }
    timers.push(
      setTimeout(() => setGameState('playing'), COUNTDOWN_STEP_MS * COUNTDOWN_SEQUENCE.length),
    )
    return () => timers.forEach(clearTimeout)
  }, [gameState])

  // 봉투 스폰 (playing 상태에서만)
  useEffect(() => {
    if (gameState !== 'playing') return

    const spawn = () => {
      setEnvelopes((prev) => {
        if (prev.length >= maxConcurrent) return prev
        return [...prev, createEnvelope(fallMs)]
      })
    }

    spawn()
    const interval = setInterval(spawn, spawnMs)
    return () => clearInterval(interval)
  }, [gameState, fallMs, spawnMs, maxConcurrent])

  // 목숨 소진 시 게임 오버
  useEffect(() => {
    if (gameState === 'playing' && lives <= 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGameState('gameover')
      canvasRef.current?.stopPencilWrite()
      setEnvelopes([])
    }
  }, [gameState, lives])

  // 레벨 토스트: playing 진입 또는 레벨 변경 시 1.5초 표시
  useEffect(() => {
    if (gameState !== 'playing') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLevelToast(null)
      return
    }
    setLevelToast(level)
    const timer = setTimeout(() => setLevelToast(null), LEVEL_TOAST_MS)
    return () => clearTimeout(timer)
  }, [gameState, level])

  const handleStart = () => {
    setLives(INITIAL_LIVES)
    setEnvelopes([])
    setPrediction(null)
    setScore(0)
    setGameState('countdown')
  }

  const handleMiss = (id: string) => {
    setLives((prev) => Math.max(0, prev - 1))
    setEnvelopes((prev) =>
      prev.map((env) => (env.id === id ? { ...env, phase: 'torn' } : env)),
    )
  }

  const handleCleared = (id: string) => {
    envelopeRefsRef.current.delete(id)
    setEnvelopes((prev) => prev.filter((env) => env.id !== id))
  }

  const handleClearCanvas = () => {
    canvasRef.current?.clear()
    setPrediction(null)
  }

  const handleSubmitCanvas = useCallback(async () => {
    const handle = canvasRef.current
    const canvas = handle?.getCanvas()
    if (!handle || !canvas || handle.isEmpty()) return

    setIsPredicting(true)
    try {
      const result = await predictMnist(canvas)
      if (result.activePixelCount === 0) {
        setPrediction(null)
        return
      }
      const top = result.topCandidates[0]
      const predictedDigit = Number(top.digit)
      setPrediction({ digit: top.digit, confidence: top.score })

      // 매칭: 같은 숫자 + falling 상태인 봉투 중 화면상 가장 아래 것을 찾아 opening 처리
      if (gameState === 'playing' && Number.isFinite(predictedDigit)) {
        const candidates = envelopes
          .filter((env) => env.digit === predictedDigit && env.phase === 'falling')
          .map((env) => {
            const rect = envelopeRefsRef.current.get(env.id)?.getBoundingClientRect()
            return { env, bottom: rect ? rect.bottom : -Infinity }
          })
          .filter((c) => c.bottom !== -Infinity)
          .sort((a, b) => b.bottom - a.bottom)

        const target = candidates[0]?.env
        if (target) {
          setEnvelopes((prev) =>
            prev.map((env) => (env.id === target.id ? { ...env, phase: 'opening' } : env)),
          )
          setScore((prev) => prev + 1)
          playSFX('mnist_game_recognition_success', false, 0.65)
        } else {
          playSFX('mnist_game_recognition_failure', false, 0.55, { stopAfterMs: 900 })
        }
      }
    } catch {
      setPrediction(null)
    } finally {
      setIsPredicting(false)
      canvasRef.current?.clear()
    }
  }, [envelopes, gameState, playSFX])

  useEffect(() => {
    if (tutorialStep !== null) return undefined

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target instanceof HTMLElement ? event.target : null
      const tagName = target?.tagName
      const isEditableTarget =
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        target?.isContentEditable === true

      if (isEditableTarget) return
      if (event.repeat) return
      if (event.code !== 'Enter' && event.code !== 'Space') return

      event.preventDefault()
      void handleSubmitCanvas()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleSubmitCanvas, tutorialStep])

  return (
    <div className="mnist-game-screen">
      <header className="mnist-game-header">
        <h2>산성비 게임</h2>
        <p>하늘에서 떨어지는 숫자를 손글씨로 적어 AI가 인식하면 사라져요.</p>
      </header>

      <div className="mnist-game-stage">
        <div className="mnist-game-sky" aria-label="떨어지는 숫자 영역" ref={skyRef}>
          {gameState === 'playing' && (
            <>
              <div className="mnist-game-score" aria-label={`맞춘 봉투 ${score}개`}>
                <span className="mnist-game-score-label">맞춘 봉투</span>
                <span className="mnist-game-score-value">{score}</span>
              </div>
              <div className="mnist-game-hud" aria-label={`목숨 ${lives}/${INITIAL_LIVES}`}>
                {Array.from({ length: INITIAL_LIVES }, (_, i) => (
                  <span
                    key={i}
                    className={`mnist-game-heart${i < lives ? ' is-full' : ' is-empty'}`}
                    aria-hidden="true"
                  >
                    ♥
                  </span>
                ))}
              </div>
            </>
          )}

          {gameState === 'playing' && levelToast !== null && (
            <div
              key={levelToast}
              className="mnist-game-level-toast"
              aria-label={`레벨 ${levelToast}`}
            >
              LEVEL {levelToast}
            </div>
          )}

          {gameState === 'playing' &&
            envelopes.map((env) => (
              <MnistGameEnvelope
                key={env.id}
                id={env.id}
                digit={env.digit}
                xPercent={env.xPercent}
                fallDurationMs={env.fallDurationMs}
                phase={env.phase}
                onMiss={handleMiss}
                onCleared={handleCleared}
                registerRef={registerEnvelopeRef}
              />
            ))}

          {gameState === 'idle' && tutorialStep === null && (
            <div className="mnist-game-overlay">
              <button
                type="button"
                className="btn-confirm mnist-game-start-button"
                onClick={handleStart}
                disabled={isModelLoading}
              >
                {isModelLoading ? '학습된 AI 불러오는 중…' : '게임 시작'}
              </button>
              <button
                type="button"
                className="mnist-game-replay-tutorial"
                onClick={handleReplayTutorial}
              >
                튜토리얼 다시 보기
              </button>
            </div>
          )}

          {gameState === 'countdown' && (
            <div
              className="mnist-game-overlay mnist-game-overlay-transparent"
              aria-label={`카운트다운 ${COUNTDOWN_SEQUENCE[countdownIndex]}`}
            >
              <span key={countdownIndex} className="mnist-game-countdown">
                {COUNTDOWN_SEQUENCE[countdownIndex]}
              </span>
            </div>
          )}

          {gameState === 'gameover' && (
            <div className="mnist-game-overlay">
              <h3 className="mnist-game-overlay-title">게임 오버</h3>
              <p className="mnist-game-overlay-score">맞춘 봉투 {score}개</p>
              <button
                type="button"
                className="btn-confirm mnist-game-start-button"
                onClick={handleStart}
              >
                다시 시작
              </button>
            </div>
          )}
        </div>

        <div className="mnist-game-side">
          <div className="mnist-game-canvas-area">
            <div className="mnist-game-canvas-slot" aria-label="손글씨 입력" ref={canvasSlotRef}>
              <MnistGameCanvas ref={canvasRef} />
            </div>
            <div className="mnist-game-canvas-buttons">
              <button
                type="button"
                className="btn-confirm blue mnist-game-action-button"
                onClick={handleClearCanvas}
              >
                지우기
              </button>
              <button
                type="button"
                className="btn-confirm mnist-game-action-button"
                onClick={handleSubmitCanvas}
                disabled={isPredicting}
              >
                {isPredicting ? '예측 중…' : '제출하기'}
              </button>
            </div>
          </div>
          <div className="mnist-game-prediction-slot" aria-label="AI 인식 결과" ref={predictionSlotRef}>
            {(() => {
              const isTutorialPredictionStep =
                tutorialStep === 'spotlight-prediction' ||
                tutorialStep === 'spotlight-confidence'
              const displayPrediction = isTutorialPredictionStep
                ? { digit: '5', confidence: 0.87 }
                : prediction

              if (isPredicting) {
                return <p className="mnist-game-placeholder">예측 중…</p>
              }
              if (displayPrediction) {
                return (
                  <div className="mnist-game-prediction-result">
                    <span className="mnist-game-prediction-digit">{displayPrediction.digit}</span>
                    <span className="mnist-game-prediction-confidence" ref={confidenceRef}>
                      {(displayPrediction.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                )
              }
              return <p className="mnist-game-placeholder">AI가 판단한 숫자</p>
            })()}
          </div>
        </div>
      </div>

      {tutorialStep !== null && (
        <MnistGameTutorial
          step={tutorialStep}
          canvasRef={canvasSlotRef}
          predictionRef={predictionSlotRef}
          confidenceRef={confidenceRef}
          skyRef={skyRef}
          onNext={handleTutorialNext}
          onSkip={handleTutorialSkip}
        />
      )}
    </div>
  )
}
