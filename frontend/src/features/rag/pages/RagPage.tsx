import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import {
  fetchRagUserCard,
  generateRagAnswer,
  saveRagUserCard,
  type GenerateRagAnswerResponse,
} from '@/api/rag'
import { completeLearningScenario } from '@/api/learningScenarios'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import { loadStoryProfileDraft } from '@/features/story/utils/storyProfileDraft'
import { useAuth } from '@/hooks/useAuth'

import RagCardFeedbackScreen from '../components/RagCardFeedbackScreen'
import RagCardSelectScreen from '../components/RagCardSelectScreen'
import RagDoneScreen from '../components/RagDoneScreen'
import RagEvidenceScreen from '../components/RagEvidenceScreen'
import RagIntroScreen from '../components/RagIntroScreen'
import RagQuizScreen from '../components/RagQuizScreen'
import RagResidentCardAddedScreen from '../components/RagResidentCardAddedScreen'
import RagRewardScreen from '../components/RagRewardScreen'
import RagStoryOpeningCloneScreen from '../components/RagStoryOpeningCloneScreen'
import { useRagMission } from '../hooks/useRagMission'
import type { RagEvidence, RagMissionState, RagResidentProfile, RagSourceCardType } from '../types'
import {
  createRagMissionResponseFromAnswer,
  createResidentProfileFromCard,
} from '../utils/ragApiAdapters'
import './rag.css'

const FAVORITE_FOOD_QUESTION = '내가 좋아하는 음식이 뭐야?'

function getInitialResidentProfile(): RagResidentProfile {
  return loadStoryProfileDraft()
}

function createDebugCandidateCards(profile: RagResidentProfile) {
  return [
    createDebugInputCard('debug-resident-1', '주민 1', '초록색', '비빔밥'),
    createDebugInputCard('debug-resident-2', '주민 2', '노란색', '떡볶이'),
    createDebugInputCard(
      'debug-resident-player',
      profile.nickname,
      profile.favoriteColor,
      profile.favoriteFood,
    ),
    createDebugInputCard('debug-resident-3', '주민 3', '보라색', '김밥'),
  ]
}

function createDebugInputCard(
  cardId: string,
  ownerName: string,
  favoriteColor: string,
  favoriteFood: string,
) {
  return {
    cardId,
    cardType: 'resident_card',
    ownerType: 'villager',
    ownerName,
    title: `${ownerName} 주민 카드`,
    rawText: `${ownerName}의 주민 카드입니다. 좋아하는 색은 ${favoriteColor}, 좋아하는 음식은 ${favoriteFood}입니다.`,
    items: [
      { key: 'nickname', label: '이름', value: ownerName },
      { key: 'favoriteColor', label: '좋아하는 색', value: favoriteColor },
      { key: 'favoriteFood', label: '좋아하는 음식', value: favoriteFood },
    ],
  }
}

function createDebugEvidence(profile: RagResidentProfile): RagEvidence {
  return {
    sourceId: 'resident-card',
    title: '주민 카드',
    fields: [
      { key: 'nickname', label: '검색된 대상', value: profile.nickname, highlighted: false },
      { key: 'favoriteColor', label: '좋아하는 색', value: profile.favoriteColor, highlighted: true },
      { key: 'favoriteFood', label: '좋아하는 음식', value: profile.favoriteFood, highlighted: true },
    ],
  }
}

function createDebugRagAnswerResponse(
  answerMode: GenerateRagAnswerResponse['answerMode'],
  profile: RagResidentProfile,
): GenerateRagAnswerResponse {
  const candidateCards = createDebugCandidateCards(profile)
  const selectedCard = candidateCards[2]

  return {
    answerMode,
    answer: `주민등록 책에서 찾았어요. 당신은 ${profile.nickname}님이고, 좋아하는 색은 ${profile.favoriteColor}, 좋아하는 음식은 ${profile.favoriteFood}이에요.`,
    candidateCards,
    selectedCard,
    retrievedSources: selectedCard.items.map((item) => ({
      cardId: selectedCard.cardId,
      key: item.key,
      label: item.label,
      value: item.value,
    })),
    usedUserCard: answerMode === 'WITH_USER_CARD',
    selectableTexts: selectedCard.items.map((item) => item.value),
  }
}

function createDebugState(debugStep: string | null, profile: RagResidentProfile): RagMissionState | null {
  if (!debugStep) return null

  const base: RagMissionState = {
    step: 'intro',
    selectedCard: null,
    scanPhase: 'idle',
    dialogIndex: 0,
    showEvidence: false,
    quizAnswered: false,
    quizErrorMessage: '',
    candidateStatus: 'idle',
    candidateCards: [],
    candidateAnswer: '',
    candidateSelectedCard: null,
    answerStatus: 'idle',
    answer: '',
    evidence: null,
    errorMessage: '',
  }
  const answer = `주민등록 책에서 찾았어요. 당신은 ${profile.nickname}님이고, 좋아하는 색은 ${profile.favoriteColor}, 좋아하는 음식은 ${profile.favoriteFood}이에요.`
  const evidence = createDebugEvidence(profile)
  const candidateCards = createDebugCandidateCards(profile)
  const normalizedDebugStep = debugStep.toLowerCase()

  switch (normalizedDebugStep) {
    case 'rag-story-5':
      return { ...base, step: 'story-opening', dialogIndex: 5 }
    case 'rag-story-6':
      return { ...base, step: 'story-opening', dialogIndex: 6 }
    case 'rag-story-7':
      return { ...base, step: 'story-opening', dialogIndex: 7 }
    case 'rag-story-8':
      return { ...base, step: 'story-opening', dialogIndex: 8 }
    case 'rag-story-9':
      return { ...base, step: 'story-opening', dialogIndex: 9 }
    case 'rag-story-10':
      return { ...base, step: 'story-opening', dialogIndex: 10 }
    case 'rag-story-11':
      return { ...base, step: 'story-opening', dialogIndex: 11 }
    case 'rag-1':
    case 'intro':
      return base
    case 'rag-2':
    case 'card-preview':
    case 'rag-3':
    case 'card-select':
      return { ...base, step: 'card-select' }
    case 'rag-4':
    case 'rag-4-1':
    case 'resident-card-detail':
      return { ...base, step: 'card-select', selectedCard: 'resident' }
    case 'rag-4-2':
    case 'rumor-card-detail':
      return { ...base, step: 'card-select', selectedCard: 'rumor' }
    case 'rag-4-3':
    case 'empty-card-detail':
      return { ...base, step: 'card-select', selectedCard: 'empty' }
    case 'rag-a-1':
    case 'rag-0a-1':
    case 'resident-card-added':
      return { ...base, step: 'source-card-added', selectedCard: 'resident' }
    case 'rag-a-2':
    case 'rag-5':
    case 'searching-db':
    case 'resident-search':
      return {
        ...base,
        step: 'card-feedback',
        selectedCard: 'resident',
        scanPhase: 'searching-db',
        candidateStatus: 'loading',
        candidateCards,
        candidateSelectedCard: candidateCards[2],
        answerStatus: 'loading',
      }
    case 'rag-a-3':
    case 'rag-6':
    case 'scanning-card':
    case 'resident-scan':
      return {
        ...base,
        step: 'card-feedback',
        selectedCard: 'resident',
        scanPhase: 'scanning-card',
        candidateStatus: 'success',
        candidateCards,
        candidateSelectedCard: candidateCards[2],
        answerStatus: 'loading',
      }
    case 'rag-a-4':
      return {
        ...base,
        step: 'card-feedback',
        selectedCard: 'resident',
        scanPhase: 'done',
        dialogIndex: 0,
        candidateStatus: 'success',
        candidateCards,
        candidateSelectedCard: candidateCards[2],
        answerStatus: 'success',
        answer,
        evidence,
      }
    case 'rag-a-5':
    case 'rag-7':
    case 'resident-answer':
      return {
        ...base,
        step: 'card-feedback',
        selectedCard: 'resident',
        scanPhase: 'done',
        dialogIndex: 1,
        candidateStatus: 'success',
        candidateCards,
        candidateSelectedCard: candidateCards[2],
        answerStatus: 'success',
        answer,
        evidence,
      }
    case 'rag-a-6':
      return {
        ...base,
        step: 'card-feedback',
        selectedCard: 'resident',
        scanPhase: 'done',
        dialogIndex: 2,
        candidateStatus: 'success',
        candidateCards,
        candidateSelectedCard: candidateCards[2],
        answerStatus: 'success',
        answer,
        evidence,
      }
    case 'rag-20':
    case 'evidence-open':
      return { ...base, step: 'evidence', selectedCard: 'resident', scanPhase: 'done', showEvidence: true, answerStatus: 'success', answer, evidence }
    case 'rag-a-7':
    case 'rag-21':
    case 'reward':
      return { ...base, step: 'reward', selectedCard: 'resident', scanPhase: 'done', answerStatus: 'success', answer, evidence }
    case 'rag-b-1':
    case 'rumor-card-added':
      return { ...base, step: 'source-card-added', selectedCard: 'rumor' }
    case 'rag-b-2':
    case 'rag-9':
    case 'rumor-search':
      return { ...base, step: 'card-feedback', selectedCard: 'rumor', scanPhase: 'searching-db' }
    case 'rag-b-3':
    case 'rag-10':
    case 'rumor-scan':
      return { ...base, step: 'card-feedback', selectedCard: 'rumor', scanPhase: 'scanning-card' }
    case 'rag-b-4':
    case 'rag-13':
    case 'rumor-result':
      return { ...base, step: 'card-feedback', selectedCard: 'rumor', scanPhase: 'done' }
    case 'rag-b-5':
      return { ...base, step: 'card-feedback', selectedCard: 'rumor', scanPhase: 'done', dialogIndex: 1 }
    case 'rag-b-6':
      return { ...base, step: 'reward', selectedCard: 'rumor', scanPhase: 'done', answerStatus: 'success', answer, evidence }
    case 'rag-c-1':
    case 'empty-card-added':
      return { ...base, step: 'source-card-added', selectedCard: 'empty' }
    case 'rag-c-2':
    case 'rag-14':
    case 'empty-search':
      return { ...base, step: 'card-feedback', selectedCard: 'empty', scanPhase: 'searching-db' }
    case 'rag-c-3':
    case 'rag-15':
    case 'empty-scan':
      return { ...base, step: 'card-feedback', selectedCard: 'empty', scanPhase: 'scanning-card' }
    case 'rag-c-4':
    case 'rag-18':
    case 'empty-result':
      return { ...base, step: 'card-feedback', selectedCard: 'empty', scanPhase: 'done' }
    case 'rag-c-5':
      return { ...base, step: 'card-feedback', selectedCard: 'empty', scanPhase: 'done', dialogIndex: 1 }
    case 'rag-c-6':
      return { ...base, step: 'reward', selectedCard: 'empty', scanPhase: 'done', answerStatus: 'success', answer, evidence }
    case 'rag-19':
    case 'evidence-answer':
      return { ...base, step: 'evidence', selectedCard: 'resident', scanPhase: 'done', answerStatus: 'success', answer, evidence }
    case 'rag-28':
    case 'quiz':
      return { ...base, step: 'quiz', selectedCard: 'resident', scanPhase: 'done', answerStatus: 'success', answer, evidence }
    case 'quiz-correct':
      return { ...base, step: 'quiz', selectedCard: 'resident', scanPhase: 'done', quizAnswered: true, answerStatus: 'success', answer, evidence }
    case 'done':
      return { ...base, step: 'done', selectedCard: 'resident', scanPhase: 'done', answerStatus: 'success', answer, evidence }
    default:
      return null
  }
}

function getCardAddedDebugStep(cardType: RagSourceCardType): string {
  if (cardType === 'resident') return 'rag-a-1'
  if (cardType === 'rumor') return 'rag-b-1'
  return 'rag-c-1'
}

function getNextDebugStepAfterCardAdded(cardType: RagSourceCardType): string {
  if (cardType === 'resident') return 'rag-a-2'
  if (cardType === 'rumor') return 'rag-b-2'
  return 'rag-c-2'
}

// eslint-disable-next-line react-refresh/only-export-components
export function isResidentAnswerDebugBridgeState(state: RagMissionState): boolean {
  return state.step === 'card-feedback'
    && state.selectedCard === 'resident'
    && state.scanPhase === 'done'
    && state.dialogIndex === 1
    && state.answerStatus === 'success'
}

// eslint-disable-next-line react-refresh/only-export-components
export function isResidentEvidenceExplainState(state: RagMissionState): boolean {
  return state.step === 'card-feedback'
    && state.selectedCard === 'resident'
    && state.scanPhase === 'done'
    && state.dialogIndex === 2
    && state.answerStatus === 'success'
}

// eslint-disable-next-line react-refresh/only-export-components
export function isResidentRewardStoryBridgeState(state: RagMissionState): boolean {
  return state.step === 'reward'
    && state.selectedCard === 'resident'
    && state.scanPhase === 'done'
    && state.answerStatus === 'success'
}

// eslint-disable-next-line react-refresh/only-export-components
export function isInvalidCardResultRewardBridgeState(state: RagMissionState): boolean {
  return state.step === 'card-feedback'
    && (state.selectedCard === 'rumor' || state.selectedCard === 'empty')
    && state.scanPhase === 'done'
    && state.dialogIndex === 1
}

// eslint-disable-next-line react-refresh/only-export-components
export function isInvalidCardRewardReturnState(state: RagMissionState): boolean {
  return state.step === 'reward'
    && (state.selectedCard === 'rumor' || state.selectedCard === 'empty')
    && state.scanPhase === 'done'
}

// eslint-disable-next-line react-refresh/only-export-components
export function getRagDoneDestination(params: URLSearchParams): string {
  if (params.get('returnTo') === 'home') return '/home'
  if (params.get('fromStory') === '1') return '/story/rag/complete'
  return '/story'
}

// eslint-disable-next-line react-refresh/only-export-components
export function getRagStoryOpeningCompleteDestination(params: URLSearchParams): string {
  if (params.get('returnTo') === 'home') return '/home'
  return '/story/ending'
}

export default function RagPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [cardSelectionEnabled, setCardSelectionEnabled] = useState(false)
  const [residentProfile, setResidentProfile] = useState<RagResidentProfile>(getInitialResidentProfile)
  const [storyOpeningReadyToAdvance, setStoryOpeningReadyToAdvance] = useState(true)
  const scanTypewriterTimerRef = useRef<number | undefined>(undefined)
  const lastSfxStateRef = useRef<string | null>(null)
  const ragStoryCompletionInFlightRef = useRef(false)
  const { playSFX } = useSFX()
  const { user } = useAuth()
  const selectedCharacterId = user?.selectedCharacter?.characterId
  const debugStep = import.meta.env.DEV ? searchParams.get('debugStep') : null
  const homeButton = searchParams.get('returnTo') === 'home' ? (
    <button
      type="button"
      className="experience-home-button"
      onClick={() => navigate('/home')}
    >
      &lt;- 홈
    </button>
  ) : null
  const withHomeButton = (content: ReactNode) => (
    <>
      {homeButton}
      {content}
    </>
  )

  const askCandidateSearch = useCallback(async () => {
    if (debugStep) {
      return createDebugRagAnswerResponse('WITHOUT_USER_CARD', residentProfile)
    }

    const response = await generateRagAnswer({
      question: FAVORITE_FOOD_QUESTION,
      answerMode: 'WITHOUT_USER_CARD',
    })

    console.info('[RAG] candidate search response', {
      answerMode: response.answerMode,
      answer: response.answer,
      candidateCards: response.candidateCards,
      selectedCard: response.selectedCard,
      retrievedSources: response.retrievedSources,
      usedUserCard: response.usedUserCard,
    })

    return response
  }, [debugStep, residentProfile])

  const askRagMission = useCallback(async () => {
    if (debugStep) {
      return createRagMissionResponseFromAnswer(
        createDebugRagAnswerResponse('WITH_USER_CARD', residentProfile),
      )
    }

    const response = await generateRagAnswer({
      question: FAVORITE_FOOD_QUESTION,
      answerMode: 'WITH_USER_CARD',
    })

    console.info('[RAG] answer response', {
      answerMode: response.answerMode,
      answer: response.answer,
      selectedCard: response.selectedCard,
      retrievedSources: response.retrievedSources,
      usedUserCard: response.usedUserCard,
      selectableTexts: response.selectableTexts,
      candidateCards: response.candidateCards,
    })
    console.info('[RAG] selected resident card', response.selectedCard)

    setResidentProfile((current) => createResidentProfileFromCard(response.selectedCard, current))

    return createRagMissionResponseFromAnswer(response)
  }, [debugStep, residentProfile])

  const {
    state,
    goIntroNext,
    confirmSelectedCard,
    previewSourceCard,
    selectResidentCardAndAsk,
    confirmSourceCardAdded,
    retryAsk,
    advanceDialog,
    goEvidence,
    goStoryOpening,
    revealEvidence,
    goReward,
    goQuiz,
    chooseQuizAnswer,
    goDone,
    resetSelection,
  } = useRagMission({ askRagMission, askCandidateSearch })
  const debugState = createDebugState(debugStep, residentProfile)
  const effectiveState = debugState ?? state
  const effectiveCardSelectionEnabled = debugStep === 'rag-3'
    || debugStep === 'card-select'
    || debugStep === 'rag-4'
    || debugStep === 'rag-4-1'
    || debugStep === 'rag-4-2'
    || debugStep === 'rag-4-3'
    || debugStep === 'resident-card-detail'
    || debugStep === 'rumor-card-detail'
    || debugStep === 'empty-card-detail'
    ? true
    : debugStep === 'rag-2' || debugStep === 'card-preview'
      ? false
      : cardSelectionEnabled

  useEffect(() => {
    if (
      debugStep !== 'rag-a-2'
      && debugStep !== 'rag-b-2'
      && debugStep !== 'rag-c-2'
      && debugStep !== 'rag-5'
      && debugStep !== 'rag-9'
      && debugStep !== 'rag-14'
      && debugStep !== 'searching-db'
      && debugStep !== 'resident-search'
      && debugStep !== 'rumor-search'
      && debugStep !== 'empty-search'
    ) {
      return undefined
    }

    const timerId = window.setTimeout(() => {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', debugStep === 'rag-c-2' || debugStep === 'rag-14' || debugStep === 'empty-search'
        ? 'rag-c-3'
        : debugStep === 'rag-b-2' || debugStep === 'rag-9' || debugStep === 'rumor-search'
          ? 'rag-b-3'
          : debugStep === 'rag-5'
            ? 'rag-6'
            : 'rag-a-3')
      setSearchParams(nextParams, { replace: true })
    }, 3000)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [debugStep, searchParams, setSearchParams])

  useEffect(() => () => {
    if (scanTypewriterTimerRef.current !== undefined) {
      window.clearTimeout(scanTypewriterTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (debugState) return undefined

    let ignore = false

    async function loadOrCreateUserCard() {
      const fallback = getInitialResidentProfile()

      try {
        const response = await fetchRagUserCard()
        if (ignore) return

        if (response.exists && response.card) {
          console.info('[RAG] loaded resident card', response.card)
          setResidentProfile(createResidentProfileFromCard(response.card, fallback))
          return
        }

        console.info('[RAG] resident card missing. creating from story profile draft', fallback)
        const saved = await saveRagUserCard({
          favoriteColor: fallback.favoriteColor,
          favoriteFood: fallback.favoriteFood,
        })
        if (!ignore) {
          console.info('[RAG] created resident card', saved.card)
          setResidentProfile(createResidentProfileFromCard(saved.card, fallback))
        }
      } catch {
        if (!ignore) {
          setResidentProfile(fallback)
        }
      }
    }

    void loadOrCreateUserCard()

    return () => {
      ignore = true
    }
  }, [debugState])

  const goNextAfterComplete = () => {
    navigate(getRagDoneDestination(searchParams), { replace: true })
  }

  const startCardSelectIntro = useCallback(() => {
    setCardSelectionEnabled(false)
    goIntroNext()
  }, [goIntroNext])

  const advanceStoryOpeningForCurrentMode = useCallback(async (nextStepNumber?: number) => {
    const storyStepMatch = debugStep?.match(/^rag-story-(\d+)$/)
    const storyStepNumber = storyStepMatch ? Number(storyStepMatch[1]) : effectiveState.dialogIndex

    if (nextStepNumber) {
      if (!debugStep) {
        goStoryOpening(nextStepNumber)
        return
      }

      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', `rag-story-${nextStepNumber}`)
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (!storyOpeningReadyToAdvance) {
      return
    }

    if (storyStepNumber === 7) {
      return
    }

    if (storyStepNumber === 8) {
      if (!debugStep) {
        goStoryOpening(10)
        return
      }

      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-story-10')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (storyStepNumber === 9) {
      if (!debugStep) {
        goStoryOpening(7)
        return
      }

      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-story-7')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (storyStepNumber >= 5 && storyStepNumber < 11) {
      if (!debugStep) {
        goStoryOpening(storyStepNumber + 1)
        return
      }

      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', `rag-story-${storyStepNumber + 1}`)
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (storyStepNumber >= 11) {
      if (searchParams.get('fromStory') === '1') {
        if (ragStoryCompletionInFlightRef.current) return

        ragStoryCompletionInFlightRef.current = true
        try {
          await completeLearningScenario('RAG')
        } catch (error) {
          console.warn('RAG story completion failed', error)
        }
      }

      navigate(getRagStoryOpeningCompleteDestination(searchParams), { replace: true })
      return
    }

    startCardSelectIntro()
  }, [
    debugStep,
    effectiveState.dialogIndex,
    goStoryOpening,
    navigate,
    searchParams,
    setSearchParams,
    startCardSelectIntro,
    storyOpeningReadyToAdvance,
  ])

  const enableCardSelection = () => {
    if (debugStep === 'rag-2' || debugStep === 'card-preview') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', debugStep === 'card-preview' ? 'card-select' : 'rag-3')
      setSearchParams(nextParams, { replace: true })
      return
    }

    setCardSelectionEnabled(true)
  }

  const continueSourceCardAdded = () => {
    if (debugStep) {
      const currentCard = effectiveState.selectedCard ?? 'resident'
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', getNextDebugStepAfterCardAdded(currentCard))
      setSearchParams(nextParams, { replace: true })
      return
    }

    confirmSourceCardAdded()
  }

  const selectSourceCardForCurrentMode = (cardType: RagSourceCardType) => {
    if (debugStep) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', getCardAddedDebugStep(cardType))
      setSearchParams(nextParams, { replace: true })
      return
    }

    previewSourceCard(cardType)
  }

  const selectResidentCardForCurrentMode = async () => {
    if (debugStep) {
      selectSourceCardForCurrentMode('resident')
      return
    }

    await selectResidentCardAndAsk()
  }

  const completeScanTypewriterForCurrentMode = useCallback(() => {
    if (
      debugStep !== 'rag-a-3'
      && debugStep !== 'rag-b-3'
      && debugStep !== 'rag-c-3'
      && debugStep !== 'rag-6'
      && debugStep !== 'rag-10'
      && debugStep !== 'rag-15'
      && debugStep !== 'scanning-card'
      && debugStep !== 'resident-scan'
      && debugStep !== 'rumor-scan'
      && debugStep !== 'empty-scan'
    ) {
      return
    }

    if (scanTypewriterTimerRef.current !== undefined) {
      window.clearTimeout(scanTypewriterTimerRef.current)
    }

    scanTypewriterTimerRef.current = window.setTimeout(() => {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', debugStep === 'rag-c-3' || debugStep === 'rag-15' || debugStep === 'empty-scan'
        ? 'rag-c-4'
        : debugStep === 'rag-b-3' || debugStep === 'rag-10' || debugStep === 'rumor-scan'
          ? 'rag-b-4'
          : 'rag-a-4')
      setSearchParams(nextParams, { replace: true })
      scanTypewriterTimerRef.current = undefined
    }, 3000)
  }, [debugStep, searchParams, setSearchParams])

  const advanceFeedbackDialogForCurrentMode = useCallback(() => {
    if (debugStep === 'rag-a-4') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-a-5')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (debugStep === 'rag-a-6') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-a-7')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (debugStep === 'rag-b-4') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-b-5')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (debugStep === 'rag-b-5') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-b-6')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (debugStep === 'rag-c-4') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-c-5')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (debugStep === 'rag-c-5') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-c-6')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (!debugStep && isResidentEvidenceExplainState(effectiveState)) {
      goReward()
      return
    }

    if (!debugStep && isInvalidCardResultRewardBridgeState(effectiveState)) {
      goReward()
      return
    }

    advanceDialog()
  }, [advanceDialog, debugStep, effectiveState, goReward, searchParams, setSearchParams])

  const goEvidenceForCurrentMode = useCallback(() => {
    if (debugStep === 'rag-a-5') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-a-6')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (!debugStep && isResidentAnswerDebugBridgeState(effectiveState)) {
      advanceDialog()
      return
    }

    goEvidence()
  }, [advanceDialog, debugStep, effectiveState, goEvidence, searchParams, setSearchParams])

  const goRewardNextForCurrentMode = useCallback(() => {
    if (debugStep === 'rag-a-7') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-story-5')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (!debugStep && isResidentRewardStoryBridgeState(effectiveState)) {
      goStoryOpening(5)
      return
    }

    if (debugStep === 'rag-b-6' || debugStep === 'rag-c-6') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.set('debugStep', 'rag-3')
      setSearchParams(nextParams, { replace: true })
      return
    }

    if (!debugStep && isInvalidCardRewardReturnState(effectiveState)) {
      resetSelection()
      setCardSelectionEnabled(true)
      return
    }

    goQuiz()
  }, [debugStep, effectiveState, goQuiz, goStoryOpening, resetSelection, searchParams, setSearchParams])

  useEffect(() => {
    if (effectiveState.step !== 'story-opening') return undefined

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return
      if (event.repeat) return

      const target = event.target
      if (
        target instanceof HTMLInputElement
        || target instanceof HTMLTextAreaElement
        || target instanceof HTMLSelectElement
        || (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return
      }

      event.preventDefault()
      advanceStoryOpeningForCurrentMode()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [advanceStoryOpeningForCurrentMode, effectiveState.step])

  useEffect(() => {
    if (effectiveState.step !== 'card-feedback') return

    const sfxStateKey = [
      effectiveState.step,
      effectiveState.selectedCard,
      effectiveState.scanPhase,
      effectiveState.answerStatus,
    ].join(':')

    if (lastSfxStateRef.current === sfxStateKey) return
    lastSfxStateRef.current = sfxStateKey

    if (effectiveState.scanPhase === 'searching-db') {
      playSFX('robot', false, 0.45)
      return
    }

    if (effectiveState.scanPhase === 'scanning-card') {
      playSFX('robot_blink', false, 0.55)
      return
    }

    if (effectiveState.scanPhase === 'done' && effectiveState.answerStatus === 'success') {
      playSFX('success', false, 0.55)
      return
    }

    if (effectiveState.scanPhase === 'done' && effectiveState.answerStatus === 'error') {
      playSFX('pop_wrong', false, 0.45)
    }
  }, [
    effectiveState.answerStatus,
    effectiveState.scanPhase,
    effectiveState.selectedCard,
    effectiveState.step,
    playSFX,
  ])

  useEffect(() => {
    if (
      effectiveState.step !== 'card-feedback'
      || effectiveState.scanPhase !== 'done'
      || (effectiveState.dialogIndex !== 0 && effectiveState.dialogIndex !== 2)
      || effectiveState.answerStatus === 'error'
    ) {
      return undefined
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return
      if (event.repeat) return

      const target = event.target
      if (
        target instanceof HTMLInputElement
        || target instanceof HTMLTextAreaElement
        || target instanceof HTMLSelectElement
        || (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return
      }

      event.preventDefault()
      advanceFeedbackDialogForCurrentMode()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [
    advanceFeedbackDialogForCurrentMode,
    effectiveState.answerStatus,
    effectiveState.dialogIndex,
    effectiveState.scanPhase,
    effectiveState.step,
  ])

  switch (effectiveState.step) {
    case 'intro':
      return withHomeButton(<RagIntroScreen onNext={startCardSelectIntro} />)

    case 'story-opening':
      return withHomeButton(
        <RagStoryOpeningCloneScreen
          stepNumber={effectiveState.dialogIndex}
          residentProfile={residentProfile}
          selectedCharacterId={selectedCharacterId}
          onTypingReadyChange={setStoryOpeningReadyToAdvance}
          onNext={advanceStoryOpeningForCurrentMode}
        />,
      )

    case 'card-select':
      return withHomeButton(
        <RagCardSelectScreen
          selectedCard={effectiveState.selectedCard}
          isSelectionEnabled={effectiveCardSelectionEnabled}
          isSubmitting={effectiveState.answerStatus === 'loading'}
          residentProfile={residentProfile}
          onEnableSelection={enableCardSelection}
          onSelectCard={selectSourceCardForCurrentMode}
          onConfirmInvalidCard={confirmSelectedCard}
          onSelectResidentCardAndAsk={selectResidentCardForCurrentMode}
        />,
      )

    case 'source-card-added':
      return effectiveState.selectedCard ? withHomeButton(
        <RagResidentCardAddedScreen
          cardType={effectiveState.selectedCard}
          onNext={continueSourceCardAdded}
        />,
      ) : null

    case 'card-feedback':
      if (!effectiveState.selectedCard) {
        return withHomeButton(
          <RagCardSelectScreen
            selectedCard={effectiveState.selectedCard}
            isSelectionEnabled={effectiveCardSelectionEnabled}
            isSubmitting={effectiveState.answerStatus === 'loading'}
            residentProfile={residentProfile}
            onEnableSelection={enableCardSelection}
            onSelectCard={selectSourceCardForCurrentMode}
            onConfirmInvalidCard={confirmSelectedCard}
            onSelectResidentCardAndAsk={selectResidentCardForCurrentMode}
          />,
        )
      }

      return withHomeButton(
        <RagCardFeedbackScreen
          selectedCard={effectiveState.selectedCard}
          scanPhase={effectiveState.scanPhase}
          residentProfile={residentProfile}
          candidateCards={effectiveState.candidateCards}
          candidateStatus={effectiveState.candidateStatus}
          answerStatus={effectiveState.answerStatus}
          answer={effectiveState.answer}
          errorMessage={effectiveState.errorMessage}
          dialogIndex={effectiveState.dialogIndex}
          selectedCharacterId={selectedCharacterId}
          onAdvanceDialog={advanceFeedbackDialogForCurrentMode}
          onGoEvidence={goEvidenceForCurrentMode}
          onRetryAsk={retryAsk}
          onRetrySelection={resetSelection}
          onScanTypewriterComplete={completeScanTypewriterForCurrentMode}
        />,
      )

    case 'evidence':
      return withHomeButton(
        <RagEvidenceScreen
          answer={effectiveState.answer}
          evidence={effectiveState.evidence}
          showEvidence={effectiveState.showEvidence}
          selectedCharacterId={selectedCharacterId}
          onRevealEvidence={revealEvidence}
          onGoReward={goReward}
          onResetSelection={resetSelection}
        />,
      )

    case 'reward':
      return withHomeButton(
        <RagRewardScreen
          profile={residentProfile}
          cardType={effectiveState.selectedCard ?? 'resident'}
          onGoQuiz={goRewardNextForCurrentMode}
        />,
      )

    case 'quiz':
      return withHomeButton(
        <RagQuizScreen
          quizAnswered={effectiveState.quizAnswered}
          quizErrorMessage={effectiveState.quizErrorMessage}
          onChooseAnswer={chooseQuizAnswer}
          onGoDone={goDone}
        />,
      )

    case 'done':
      return withHomeButton(<RagDoneScreen onNext={goNextAfterComplete} />)
  }
}
