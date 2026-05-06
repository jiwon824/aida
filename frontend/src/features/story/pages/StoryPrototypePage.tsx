import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import { ApiError, signup } from '@/api/auth'
import { completeLearningScenario, fetchLearningScenarioProgress } from '@/api/learningScenarios'
import AiMissionFeedback from '@/components/guide/AiMissionFeedback'
import { isLocalDevAuthHost } from '@/features/auth/utils/devAuth'
import {
  getAuthNicknameValidationMessage,
  getPinValidationMessage,
} from '@/features/auth/utils/authForm'
import { useAuth } from '@/hooks/useAuth'
import StoryChoice from '../components/StoryChoice'
import StoryDialogue from '../components/StoryDialogue'
import StoryDialoguePanel from '../components/StoryDialoguePanel'
import StoryMiniGameShell from '../components/StoryMiniGameShell'
import StorySceneFrame from '../components/StorySceneFrame'
import {
  getInitialOnboardingStoryScene,
  getOnboardingRegistrationStep,
  getNextOnboardingStorySceneId,
  getOnboardingStoryScene,
  getPreviousOnboardingStorySceneId,
} from '../data/onboardingStory'
import { type StoryEntryMode } from '../utils/storyCompletionAction'
import { resolveStoryCompletionDestination } from '../utils/storyCompletionDestination'
import { resolveStoryScenario } from '../utils/storyScenario'
import type { LearningScenarioCode } from '../utils/storyProgress'

import './story.css'

type StoryPrototypePageProps = {
  entryMode?: StoryEntryMode
}

type StoryRegistrationForm = {
  nickname: string
  password: string
  passwordConfirm: string
}

const initialRegistrationForm: StoryRegistrationForm = {
  nickname: '',
  password: '',
  passwordConfirm: '',
}

const DEFAULT_ONBOARDING_CHARACTER_ID = 1

const canBypassRegistration =
  import.meta.env.DEV &&
  typeof window !== 'undefined' &&
  isLocalDevAuthHost(window.location.hostname)

export default function StoryPrototypePage({
  entryMode = 'authenticated',
}: StoryPrototypePageProps) {
  const navigate = useNavigate()
  const { login, loginAsDevUser } = useAuth()
  const [scenarioCode, setScenarioCode] = useState<LearningScenarioCode>('PET')
  const [loadingScenario, setLoadingScenario] = useState(entryMode === 'authenticated')
  const [savingCompletion, setSavingCompletion] = useState(false)
  const [sceneId, setSceneId] = useState(getInitialOnboardingStoryScene().id)
  const [lastFeedback, setLastFeedback] = useState('')
  const [registrationForm, setRegistrationForm] = useState(initialRegistrationForm)
  const [registrationError, setRegistrationError] = useState('')
  const scene = getOnboardingStoryScene(sceneId)
  const registrationStep = entryMode === 'onboarding' ? getOnboardingRegistrationStep(scene.id) : null
  const showDialoguePanel = scene.kind !== 'stage'
  const showPlaceholder = scene.placeholder || scene.kind === 'ui' || scene.kind === 'interaction'

  const loadScenario = useCallback(() => {
    let alive = true

    setLoadingScenario(entryMode === 'authenticated')
    void resolveStoryScenario(entryMode, fetchLearningScenarioProgress)
      .then((state) => {
        if (!alive) return

        if (state.redirectTo) {
          navigate(state.redirectTo, { replace: true })
          return
        }

        if (state.scenarioCode) {
          setScenarioCode(state.scenarioCode)
        }
      })
      .finally(() => {
        if (alive) setLoadingScenario(false)
      })

    return () => {
      alive = false
    }
  }, [entryMode, navigate])

  useEffect(() => loadScenario(), [loadScenario])

  const goNext = () => {
    const nextSceneId = getNextOnboardingStorySceneId(scene.id)
    if (nextSceneId) setSceneId(nextSceneId)
  }

  const goBack = () => {
    const previousSceneId = getPreviousOnboardingStorySceneId(scene.id)
    if (previousSceneId) {
      setSceneId(previousSceneId)
      return
    }

    navigate('/', { replace: true })
  }

  const updateRegistrationField = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setRegistrationForm((previous) => ({ ...previous, [name]: value }))
  }

  const continueNicknameStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRegistrationError('')

    const nicknameMessage = getAuthNicknameValidationMessage(registrationForm.nickname)
    if (nicknameMessage) {
      setRegistrationError(nicknameMessage)
      return
    }

    goNext()
  }

  const continuePasswordStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRegistrationError('')

    const pinMessage = getPinValidationMessage(registrationForm.password)
    if (pinMessage) {
      setRegistrationError(pinMessage)
      return
    }

    if (registrationForm.password !== registrationForm.passwordConfirm) {
      setRegistrationError('마을 암호가 서로 달라요.')
      return
    }

    goNext()
  }

  const bypassRegistrationStep = () => {
    setRegistrationError('')
    goNext()
  }

  const selectChoice = (choiceId: string) => {
    const choice = scene.choices?.find((item) => item.id === choiceId)
    const nextSceneId = choice?.nextSceneId ?? null
    if (!nextSceneId) return

    setLastFeedback(choice?.feedback ?? '')
    setSceneId(nextSceneId)
  }

  const finishStory = async () => {
    if (savingCompletion) return

    setSavingCompletion(true)

    if (entryMode === 'onboarding') {
      setRegistrationError('')

      const hasIncompleteRegistration =
        !registrationForm.nickname.trim() ||
        !registrationForm.password ||
        registrationForm.password !== registrationForm.passwordConfirm

      if (canBypassRegistration && hasIncompleteRegistration) {
        loginAsDevUser()
        navigate('/home', { replace: true })
        return
      }

      try {
        await signup({
          nickname: registrationForm.nickname.trim(),
          password: registrationForm.password,
          passwordConfirm: registrationForm.passwordConfirm,
          selectedCharacterId: DEFAULT_ONBOARDING_CHARACTER_ID,
        })
        await login(registrationForm.nickname.trim(), registrationForm.password)
        navigate('/home', { replace: true })
      } catch (error) {
        setRegistrationError(
          error instanceof ApiError
            ? error.message
            : error instanceof Error
              ? error.message
              : '마을 등록을 완료하지 못했어요.',
        )
        setSavingCompletion(false)
      }

      return
    }

    const destination = await resolveStoryCompletionDestination(
      entryMode,
      scenarioCode,
      completeLearningScenario,
      fetchLearningScenarioProgress,
    )

    if (entryMode === 'authenticated' && destination === '/story') {
      setSceneId(getInitialOnboardingStoryScene().id)
      setLastFeedback('')
      setSavingCompletion(false)
      loadScenario()
      return
    }

    navigate(destination, { replace: entryMode === 'authenticated' })
  }

  const renderRegistrationStep = () => {
    if (registrationStep === 'nickname') {
      return (
        <form className="story-registration-form" onSubmit={continueNicknameStep}>
          <strong>마을에서 부를 이름을 알려주세요.</strong>
          <input
            className="story-registration-input"
            type="text"
            name="nickname"
            value={registrationForm.nickname}
            onChange={updateRegistrationField}
            autoComplete="username"
            placeholder="닉네임"
          />
          {registrationError ? <p className="story-registration-error">{registrationError}</p> : null}
          <div className="story-registration-actions">
            {canBypassRegistration ? (
              <button className="story-registration-dev-action" type="button" onClick={bypassRegistrationStep}>
                개발용 건너뛰기
              </button>
            ) : null}
            <button className="story-text-action" type="submit">
              다음
            </button>
          </div>
        </form>
      )
    }

    if (registrationStep === 'password') {
      return (
        <form className="story-registration-form" onSubmit={continuePasswordStep}>
          <strong>마을 안에서만 쓸 4자리 암호를 정해요.</strong>
          <input
            className="story-registration-input"
            type="password"
            name="password"
            value={registrationForm.password}
            onChange={updateRegistrationField}
            autoComplete="new-password"
            inputMode="numeric"
            maxLength={4}
            placeholder="4자리 암호"
          />
          <input
            className="story-registration-input"
            type="password"
            name="passwordConfirm"
            value={registrationForm.passwordConfirm}
            onChange={updateRegistrationField}
            autoComplete="new-password"
            inputMode="numeric"
            maxLength={4}
            placeholder="암호 확인"
          />
          {registrationError ? <p className="story-registration-error">{registrationError}</p> : null}
          <div className="story-registration-actions">
            {canBypassRegistration ? (
              <button className="story-registration-dev-action" type="button" onClick={bypassRegistrationStep}>
                개발용 건너뛰기
              </button>
            ) : null}
            <button className="story-text-action" type="submit">
              다음
            </button>
          </div>
        </form>
      )
    }

    if (registrationStep === 'confirm') {
      return (
        <div className="story-registration-form">
          <strong>이 이름으로 마을 입장 준비를 마칠게요.</strong>
          <div className="story-confirm-card">
            <span className="story-confirm-label">입장 이름</span>
            <strong>{registrationForm.nickname || '이름을 먼저 입력해 주세요.'}</strong>
            <span className="story-confirm-label">체험용 암호</span>
            <p>{registrationForm.password ? '입력 완료' : '암호를 먼저 정해 주세요.'}</p>
          </div>
          {registrationError ? <p className="story-registration-error">{registrationError}</p> : null}
          <div className="story-registration-actions">
            {canBypassRegistration ? (
              <button className="story-registration-dev-action" type="button" onClick={bypassRegistrationStep}>
                개발용 건너뛰기
              </button>
            ) : null}
            <button className="story-text-action" type="button" onClick={goNext}>
              다음
            </button>
          </div>
        </div>
      )
    }

    return null
  }

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <button className="story-back-action" type="button" onClick={goBack}>
          {'< 이야기'}
        </button>
        {loadingScenario ? (
          <section className="story-scene-frame dialogue">
            <div className="story-scene-content">
              <StoryDialoguePanel>
                <p className="story-dialogue-text">이야기를 준비하고 있어요.</p>
              </StoryDialoguePanel>
            </div>
          </section>
        ) : (
          <StorySceneFrame scene={scene}>
            {showDialoguePanel ? (
              <StoryDialoguePanel>
                {registrationStep ? (
                  renderRegistrationStep()
                ) : showPlaceholder ? (
                  <div className="story-placeholder">
                    <strong>{scene.title}</strong>
                    <p>{scene.body}</p>
                    <span>이 구간은 이후 실제 UI 또는 미니게임으로 연결됩니다.</span>
                  </div>
                ) : (
                  <StoryDialogue scene={scene} />
                )}
                {lastFeedback && scene.kind === 'result' ? (
                  <AiMissionFeedback tone="hint" label="선택 결과">
                    {lastFeedback}
                  </AiMissionFeedback>
                ) : null}
                {registrationStep ? null : scene.choices ? (
                  <StoryChoice choices={scene.choices} onSelect={selectChoice} />
                ) : (
                  <div className="story-actions">
                    {scene.nextSceneId ? (
                      <button className="story-text-action" type="button" onClick={goNext}>
                        다음
                      </button>
                    ) : (
                      <button
                        className="story-text-action"
                        type="button"
                        onClick={finishStory}
                        disabled={savingCompletion}
                      >
                        {entryMode === 'onboarding' ? '다음 이야기로' : '이야기 마치기'}
                      </button>
                    )}
                  </div>
                )}
                {registrationError && !registrationStep ? (
                  <p className="story-registration-error">{registrationError}</p>
                ) : null}
              </StoryDialoguePanel>
            ) : (
              <button
                aria-label="다음 장면으로 이동"
                className="story-scene-advance"
                type="button"
                onClick={scene.nextSceneId ? goNext : finishStory}
              >
                <span className="story-scene-advance-label">다음</span>
              </button>
            )}
          </StorySceneFrame>
        )}
      </StoryMiniGameShell>
    </main>
  )
}
