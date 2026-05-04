import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'

import { ApiError, signup } from '@/api/auth'
import { completeLearningScenario, fetchLearningScenarioProgress } from '@/api/learningScenarios'
import { fetchCharacters, type CharacterSummary } from '@/api/user'
import AiMissionFeedback from '@/components/guide/AiMissionFeedback'
import { isLocalDevAuthHost } from '@/features/auth/utils/devAuth'
import { getAuthNicknameValidationMessage, getPinValidationMessage } from '@/features/auth/utils/authForm'
import {
  createVisibleCharacters,
  normalizeSelectedCharacterId,
  resolveCharacterImageSrc,
} from '@/features/profile/utils/profileForm'
import { useAuth } from '@/hooks/useAuth'
import { isRagStoryHandoffScene } from '../data/ragStory'
import type { StoryScene } from '../types'
import RagStoryEvidenceCard from '../rag/components/RagStoryEvidenceCard'
import RagStoryVisual from '../rag/components/RagStoryVisual'
import StoryChoice from '../shared/components/StoryChoice'
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from '../shared/components/StoryCharacterDialogue'
import StoryDialogue from '../shared/components/StoryDialogue'
import StoryDialoguePanel from '../shared/components/StoryDialoguePanel'
import StoryMiniGameShell from '../shared/components/StoryMiniGameShell'
import StorySceneFrame from '../shared/components/StorySceneFrame'
import {
  getOnboardingRegistrationStep,
} from '../data/onboardingStory'
import { type StoryEntryMode } from '../utils/storyCompletionAction'
import { resolveStoryCompletionDestination } from '../utils/storyCompletionDestination'
import { type StoryProfileDraft, loadStoryProfileDraft, saveStoryProfileDraft } from '../utils/storyProfileDraft'
import {
  getInitialSceneIdForScenario,
  getNextSceneIdForScenario,
  getPreviousSceneIdForScenario,
  getSceneForScenario,
} from '../utils/storySceneRegistry'
import { resolveStoryScenario } from '../utils/storyScenario'
import { shouldAdvanceStoryFromKeyboard } from '../utils/storyAdvanceInput'
import { resolveStoryCharacterPortrait } from '../utils/storyCharacterPortrait'
import type { LearningScenarioCode } from '../utils/storyProgress'

import '../shared/story.css'
import '../intro/story-intro.css'
import '../pet/story-pet.css'
import '../mnist/story-mnist.css'
import '../rag/story-rag.css'
import '../ending/story-ending.css'

type StoryPrototypePageProps = {
  entryMode?: StoryEntryMode
}

type StoryRegistrationForm = {
  nickname: string
  password: string
  passwordConfirm: string
  selectedCharacterId: number | null
}

const initialRegistrationForm: StoryRegistrationForm = {
  nickname: '',
  password: '',
  passwordConfirm: '',
  selectedCharacterId: null,
}

const canBypassRegistration =
  import.meta.env.DEV &&
  typeof window !== 'undefined' &&
  isLocalDevAuthHost(window.location.hostname)

function normalizeScenarioCode(value: string | undefined): LearningScenarioCode | null {
  const normalized = value?.trim().toUpperCase()

  if (normalized === 'PET' || normalized === 'MNIST' || normalized === 'RAG') {
    return normalized
  }

  return null
}

function replaceStoryTokens(value: string, profile: StoryProfileDraft) {
  return value
    .replaceAll('[닉네임]', profile.nickname)
    .replaceAll('[좋아하는 색]', profile.favoriteColor)
    .replaceAll('[좋아하는 음식]', profile.favoriteFood)
}

function applyStoryProfile(scene: StoryScene, profile: StoryProfileDraft): StoryScene {
  return {
    ...scene,
    title: replaceStoryTokens(scene.title, profile),
    body: replaceStoryTokens(scene.body, profile),
    mission: scene.mission ? replaceStoryTokens(scene.mission, profile) : undefined,
  }
}

export default function StoryPrototypePage({ entryMode = 'authenticated' }: StoryPrototypePageProps) {
  const navigate = useNavigate()
  const { scenarioCode: scenarioParam } = useParams()
  const [searchParams] = useSearchParams()
  const { user, login, loginAsDevUser } = useAuth()
  const requestedScenarioCode = normalizeScenarioCode(scenarioParam)
  const ragPhase = searchParams.get('phase') === 'ending' ? 'ending' : 'intro'
  const [scenarioCode, setScenarioCode] = useState<LearningScenarioCode>(requestedScenarioCode ?? 'PET')
  const [loadingScenario, setLoadingScenario] = useState(entryMode === 'authenticated' && requestedScenarioCode === null)
  const [savingCompletion, setSavingCompletion] = useState(false)
  const [sceneId, setSceneId] = useState(getInitialSceneIdForScenario(requestedScenarioCode ?? 'PET', ragPhase))
  const [lastFeedback, setLastFeedback] = useState('')
  const [registrationForm, setRegistrationForm] = useState(initialRegistrationForm)
  const [registrationError, setRegistrationError] = useState('')
  const [characters, setCharacters] = useState<CharacterSummary[]>([])
  const [characterError, setCharacterError] = useState('')
  const [storyProfile, setStoryProfile] = useState<StoryProfileDraft>(() => loadStoryProfileDraft())

  const scene = getSceneForScenario(scenarioCode, sceneId)
  const resolvedScene = useMemo(() => applyStoryProfile(scene, storyProfile), [scene, storyProfile])
  const registrationStep = entryMode === 'onboarding' ? getOnboardingRegistrationStep(resolvedScene.id) : null
  const visibleCharacters = useMemo(() => createVisibleCharacters(characters, null), [characters])
  const showDialoguePanel = resolvedScene.kind !== 'stage'
  const showPlaceholder =
    resolvedScene.placeholder || resolvedScene.kind === 'ui' || resolvedScene.kind === 'interaction'
  const isRagScenario = scenarioCode === 'RAG'
  const isRagEnding = isRagScenario && ragPhase === 'ending'
  const showDialoguePanel = scene.kind !== 'stage'
  const showPlaceholder = scene.placeholder || scene.kind === 'ui' || scene.kind === 'interaction'
  const speakingCharacter = scene.characters?.find((character) => character.speaking) ?? scene.characters?.[0]
  const canAdvanceDialogue = !registrationStep && !scene.choices && !showPlaceholder
  const speakingCharacterName = speakingCharacter?.name || scene.speaker
  const speakingCharacterImageSrc = speakingCharacterName
    ? resolveStoryCharacterPortrait(speakingCharacterName)
    : undefined

  const loadScenario = useCallback(() => {
    if (requestedScenarioCode) {
      setScenarioCode(requestedScenarioCode)
      setLoadingScenario(false)
      return () => {}
    }

    let alive = true

    queueMicrotask(() => {
      if (alive) setLoadingScenario(entryMode === 'authenticated')
    })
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
  }, [entryMode, navigate, requestedScenarioCode])

  useEffect(() => {
    const cleanup = loadScenario()
    return cleanup
  }, [loadScenario])

  useEffect(() => {
    const nextSceneId = getInitialSceneIdForScenario(requestedScenarioCode ?? scenarioCode, ragPhase)
    setSceneId(nextSceneId)
    setLastFeedback('')
  }, [ragPhase, requestedScenarioCode, scenarioCode])

  useEffect(() => {
    const loadedDraft = loadStoryProfileDraft()
    const nextDraft = {
      ...loadedDraft,
      nickname: user?.nickname?.trim() || loadedDraft.nickname,
    }

    setStoryProfile(nextDraft)
    saveStoryProfileDraft(nextDraft)
  }, [user?.nickname])

  useEffect(() => {
    if (entryMode !== 'onboarding') return undefined

    let cancelled = false

    async function loadCharacters() {
      try {
        const response = await fetchCharacters()
        if (!cancelled) {
          setCharacters(response.characters)
        }
      } catch {
        if (!cancelled) {
          setCharacterError('캐릭터 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.')
        }
      }
    }

    void loadCharacters()

    return () => {
      cancelled = true
    }
  }, [entryMode])

  const goNext = () => {
    const nextSceneId = getNextSceneIdForScenario(scenarioCode, resolvedScene.id)
    if (nextSceneId) setSceneId(nextSceneId)
  }

  const goBack = () => {
    const previousSceneId = getPreviousSceneIdForScenario(scenarioCode, resolvedScene.id)
    if (previousSceneId) {
      setSceneId(previousSceneId)
      return
    }

    if (isRagEnding) {
      navigate('/rag', { replace: true })
      return
    }

    if (requestedScenarioCode) {
      navigate('/story', { replace: true })
      return
    }

    navigate('/', { replace: true })
  }

  const updateRegistrationField = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setRegistrationForm((previous) => ({ ...previous, [name]: value }))
  }

  const selectCharacter = (characterId: number) => {
    setRegistrationForm((previous) => ({
      ...previous,
      selectedCharacterId: normalizeSelectedCharacterId(characterId),
    }))
    setRegistrationError('')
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
      setRegistrationError('비밀번호 확인이 일치하지 않아요.')
      return
    }

    goNext()
  }

  const continueCharacterStep = () => {
    setRegistrationError('')

    if (registrationForm.selectedCharacterId === null) {
      setRegistrationError('캐릭터를 하나 골라 주세요.')
      return
    }

    goNext()
  }

  const bypassRegistrationStep = () => {
    setRegistrationError('')
    goNext()
  }

  const selectChoice = (choiceId: string) => {
    const choice = resolvedScene.choices?.find((item) => item.id === choiceId)
    const nextSceneId = choice?.nextSceneId ?? null
    if (!nextSceneId) return

    setLastFeedback(choice?.feedback ?? '')
    setSceneId(nextSceneId)
  }

  const moveToRagExperience = () => {
    navigate('/rag?fromStory=1', { replace: true })
  }

  const finishStory = async () => {
    if (savingCompletion) return

    setSavingCompletion(true)

    if (entryMode === 'onboarding') {
      setRegistrationError('')

      const hasIncompleteRegistration =
        !registrationForm.nickname.trim() ||
        !registrationForm.password ||
        registrationForm.password !== registrationForm.passwordConfirm ||
        registrationForm.selectedCharacterId === null

      if (canBypassRegistration && hasIncompleteRegistration) {
        loginAsDevUser()
        navigate('/story', { replace: true })
        return
      }

      try {
        if (registrationForm.selectedCharacterId === null) {
          throw new Error('캐릭터를 선택해 주세요.')
        }

        const profileDraft = {
          ...storyProfile,
          nickname: registrationForm.nickname.trim() || storyProfile.nickname,
        }

        saveStoryProfileDraft(profileDraft)
        setStoryProfile(profileDraft)

        await signup({
          nickname: registrationForm.nickname.trim(),
          password: registrationForm.password,
          passwordConfirm: registrationForm.passwordConfirm,
          selectedCharacterId: registrationForm.selectedCharacterId,
        })
        await login(registrationForm.nickname.trim(), registrationForm.password)
        navigate('/story', { replace: true })
      } catch (error) {
        setRegistrationError(
          error instanceof ApiError
            ? error.message
            : error instanceof Error
              ? error.message
              : '회원가입을 완료하지 못했어요.',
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
      setLastFeedback('')
      setSavingCompletion(false)
      loadScenario()
      return
    }

    navigate(destination, { replace: entryMode === 'authenticated' })
  }

  const advanceStory = () => {
    if (scene.nextSceneId) {
      goNext()
      return
    }

    void finishStory()
  }

  useEffect(() => {
    if (!canAdvanceDialogue) return undefined

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target instanceof HTMLElement ? event.target.tagName : null
      if (!shouldAdvanceStoryFromKeyboard({ code: event.code, targetTagName: target })) return

      event.preventDefault()
      advanceStory()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  })

  const advanceLabel = scene.nextSceneId
    ? '다음'
    : entryMode === 'onboarding'
      ? '다음 이야기로'
      : '이야기 마치기'
  const advanceDisabled = !scene.nextSceneId && savingCompletion

  const renderDialogueFeedback = () =>
    lastFeedback && scene.kind === 'result' ? (
      <AiMissionFeedback tone="hint" label="선택 결과">
        {lastFeedback}
      </AiMissionFeedback>
    ) : null

  const renderSceneDialogue = () => {
    if (speakingCharacter?.position === 'left') {
      return (
        <StoryCharacterDialogueLeft
          characterName={speakingCharacterName}
          characterImageSrc={speakingCharacterImageSrc}
          advanceDisabled={advanceDisabled}
          advanceLabel={advanceLabel}
          canAdvance={canAdvanceDialogue}
          onAdvance={advanceStory}
        >
          <StoryDialogue scene={scene} showSpeaker={false} />
          {renderDialogueFeedback()}
        </StoryCharacterDialogueLeft>
      )
    }

    if (speakingCharacter?.position === 'right') {
      return (
        <StoryCharacterDialogueRight
          characterName={speakingCharacterName}
          characterImageSrc={speakingCharacterImageSrc}
          advanceDisabled={advanceDisabled}
          advanceLabel={advanceLabel}
          canAdvance={canAdvanceDialogue}
          onAdvance={advanceStory}
        >
          <StoryDialogue scene={scene} showSpeaker={false} />
          {renderDialogueFeedback()}
        </StoryCharacterDialogueRight>
      )
    }

    return (
      <StoryDialoguePanel
        advanceDisabled={advanceDisabled}
        advanceLabel={advanceLabel}
        canAdvance={canAdvanceDialogue}
        onAdvance={advanceStory}
      >
        <StoryDialogue scene={scene} />
        {renderDialogueFeedback()}
      </StoryDialoguePanel>
    )
  }

  const renderRegistrationStep = () => {
    if (registrationStep === 'nickname') {
      return (
        <form className="story-registration-form" onSubmit={continueNicknameStep}>
          <strong>마을에서 부를 닉네임을 알려 주세요.</strong>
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
                개발용으로 건너뛰기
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
          <strong>4자리 비밀번호를 정해 주세요.</strong>
          <input
            className="story-registration-input"
            type="password"
            name="password"
            value={registrationForm.password}
            onChange={updateRegistrationField}
            autoComplete="new-password"
            inputMode="numeric"
            maxLength={4}
            placeholder="4자리 비밀번호"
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
            placeholder="비밀번호 확인"
          />
          {registrationError ? <p className="story-registration-error">{registrationError}</p> : null}
          <div className="story-registration-actions">
            {canBypassRegistration ? (
              <button className="story-registration-dev-action" type="button" onClick={bypassRegistrationStep}>
                개발용으로 건너뛰기
              </button>
            ) : null}
            <button className="story-text-action" type="submit">
              다음
            </button>
          </div>
        </form>
      )
    }

    if (registrationStep === 'character') {
      return (
        <div className="story-registration-form">
          <strong>함께 다닐 캐릭터를 골라 주세요.</strong>
          {characterError ? <p className="story-registration-error">{characterError}</p> : null}
          <div className="story-character-grid">
            {visibleCharacters.map((character) => (
              <button
                key={character.characterId}
                type="button"
                className={`story-character-card ${
                  registrationForm.selectedCharacterId === character.characterId ? 'selected' : ''
                }`}
                onClick={() => selectCharacter(character.characterId)}
              >
                <span className="story-character-thumb">
                  <span aria-hidden="true">{character.name.slice(0, 1)}</span>
                  <img
                    src={resolveCharacterImageSrc(character.imageUrl)}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.style.display = 'none'
                    }}
                  />
                </span>
                <strong>{character.name}</strong>
              </button>
            ))}
          </div>
          {registrationError ? <p className="story-registration-error">{registrationError}</p> : null}
          <div className="story-registration-actions">
            {canBypassRegistration ? (
              <button className="story-registration-dev-action" type="button" onClick={bypassRegistrationStep}>
                개발용으로 건너뛰기
              </button>
            ) : null}
            <button className="story-text-action" type="button" onClick={continueCharacterStep}>
              다음
            </button>
          </div>
        </div>
      )
    }

    return null
  }

  const renderPlaceholder = () => {
    if (isRagScenario && isRagStoryHandoffScene(resolvedScene.id)) {
      return (
        <div className="story-placeholder">
          <strong>{resolvedScene.title}</strong>
          <p>{resolvedScene.body}</p>
          <span>자료 카드 선택 체험은 RAG 페이지에서 이어집니다.</span>
          <div className="story-actions story-actions-inline">
            <button className="story-text-action" type="button" onClick={moveToRagExperience}>
              체험하러 가기
            </button>
          </div>
        </div>
      )
    }

    if (isRagScenario && resolvedScene.sourceId === 'S258') {
      return (
        <div className="story-placeholder">
          <strong>{resolvedScene.title}</strong>
          <p>{resolvedScene.body}</p>
          <span>정답은 다음 장면에서 정리됩니다.</span>
        </div>
      )
    }

    return (
      <div className="story-placeholder">
        <strong>{resolvedScene.title}</strong>
        <p>{resolvedScene.body}</p>
        <span>이 장면은 전용 UI 블록으로 구성됩니다.</span>
      </div>
    )
  }

  const renderRagSupplement = () => {
    if (!isRagEnding) return null
    if (!resolvedScene.sourceId) return null

    const sceneNumber = Number(resolvedScene.sourceId.slice(1))
    if (Number.isNaN(sceneNumber) || sceneNumber < 248) return null

    return <RagStoryEvidenceCard profile={storyProfile} />
  }

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <button className="story-back-action" type="button" onClick={goBack}>
          {'< 뒤로'}
        </button>
        {loadingScenario ? (
          <section className="story-scene-frame dialogue">
            <div className="story-scene-content">
              <StoryDialoguePanel>
                <p className="story-dialogue-text">장면을 불러오는 중이에요.</p>
              </StoryDialoguePanel>
            </div>
          </section>
        ) : (
          <StorySceneFrame scene={resolvedScene} visual={isRagScenario ? <RagStoryVisual scene={resolvedScene} /> : undefined}>
            {showDialoguePanel ? (
              <StoryDialoguePanel>
                {registrationStep ? (
                  renderRegistrationStep()
                ) : showPlaceholder ? (
                  renderPlaceholder()
                ) : (
                  <StoryDialogue scene={resolvedScene} />
                )}
                {renderRagSupplement()}
                {lastFeedback && resolvedScene.kind === 'result' ? (
                  <AiMissionFeedback tone="hint" label="선택 결과">
                    {lastFeedback}
                  </AiMissionFeedback>
                ) : null}
                {registrationStep ? null : resolvedScene.choices ? (
                  <StoryChoice choices={resolvedScene.choices} onSelect={selectChoice} />
                ) : !isRagStoryHandoffScene(resolvedScene.id) ? (
                  <div className="story-actions">
                    {resolvedScene.nextSceneId ? (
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
                        {entryMode === 'onboarding' ? '회원가입 완료' : '스토리 마치기'}
                      </button>
                    )}
                  </div>
                ) : null}
                {registrationError && !registrationStep ? (
                  <p className="story-registration-error">{registrationError}</p>
                ) : null}
              </StoryDialoguePanel>
              registrationStep || showPlaceholder || scene.choices ? (
                <StoryDialoguePanel
                  advanceDisabled={advanceDisabled}
                  advanceLabel={registrationStep || scene.choices ? undefined : advanceLabel}
                  className={registrationStep ? 'registration' : undefined}
                  onAdvance={advanceStory}
                >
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
                  ) : null}
                  {registrationError && !registrationStep ? (
                    <p className="story-registration-error">{registrationError}</p>
                  ) : null}
                </StoryDialoguePanel>
              ) : (
                renderSceneDialogue()
              )
            ) : (
              <button
                aria-label="다음 장면으로 이동"
                className="story-scene-advance"
                type="button"
                onClick={resolvedScene.nextSceneId ? goNext : finishStory}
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
