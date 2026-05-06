import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { fetchRagUserCard, generateRagAnswer, saveRagUserCard } from '@/api/rag'
import { loadStoryProfileDraft } from '@/features/story/utils/storyProfileDraft'

import RagCardFeedbackScreen from '../components/RagCardFeedbackScreen'
import RagCardSelectScreen from '../components/RagCardSelectScreen'
import RagDoneScreen from '../components/RagDoneScreen'
import RagEvidenceScreen from '../components/RagEvidenceScreen'
import RagIntroScreen from '../components/RagIntroScreen'
import RagQuizScreen from '../components/RagQuizScreen'
import RagRewardScreen from '../components/RagRewardScreen'
import { useRagMission } from '../hooks/useRagMission'
import type { RagResidentProfile } from '../types'
import {
  createRagMissionResponseFromAnswer,
  createResidentProfileFromCard,
} from '../utils/ragApiAdapters'
import './rag.css'

const FAVORITE_FOOD_QUESTION = '내가 좋아하는 음식이 뭐야?'

function getInitialResidentProfile(): RagResidentProfile {
  return loadStoryProfileDraft()
}

export default function RagPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [cardSelectionEnabled, setCardSelectionEnabled] = useState(false)
  const [residentProfile, setResidentProfile] = useState<RagResidentProfile>(getInitialResidentProfile)
  const fromStory = searchParams.get('fromStory') === '1'
  const askCandidateSearch = useCallback(async () => {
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
  }, [])
  const askRagMission = useCallback(async () => {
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
  }, [])
  const {
    state,
    goIntroNext,
    selectCard,
    confirmSelectedCard,
    selectResidentCardAndAsk,
    retryAsk,
    advanceDialog,
    goEvidence,
    revealEvidence,
    goReward,
    goQuiz,
    chooseQuizAnswer,
    goDone,
    resetSelection,
  } = useRagMission({ askRagMission, askCandidateSearch })

  useEffect(() => {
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
  }, [])

  const goNextAfterComplete = () => {
    navigate(fromStory ? '/story/rag?phase=ending' : '/story', { replace: true })
  }

  const startCardSelectIntro = () => {
    setCardSelectionEnabled(false)
    goIntroNext()
  }

  const enableCardSelection = () => {
    setCardSelectionEnabled(true)
  }

  switch (state.step) {
    case 'intro':
      return <RagIntroScreen onNext={startCardSelectIntro} />

    case 'card-select':
      return (
        <RagCardSelectScreen
          selectedCard={state.selectedCard}
          isSelectionEnabled={cardSelectionEnabled}
          isSubmitting={state.answerStatus === 'loading'}
          onEnableSelection={enableCardSelection}
          onSelectCard={selectCard}
          onConfirmInvalidCard={confirmSelectedCard}
          onSelectResidentCardAndAsk={selectResidentCardAndAsk}
        />
      )

    case 'card-feedback':
      if (!state.selectedCard) {
        return (
          <RagCardSelectScreen
            selectedCard={state.selectedCard}
            isSelectionEnabled={cardSelectionEnabled}
            isSubmitting={state.answerStatus === 'loading'}
            onEnableSelection={enableCardSelection}
            onSelectCard={selectCard}
            onConfirmInvalidCard={confirmSelectedCard}
            onSelectResidentCardAndAsk={selectResidentCardAndAsk}
          />
        )
      }

      return (
        <RagCardFeedbackScreen
          selectedCard={state.selectedCard}
          scanPhase={state.scanPhase}
          residentProfile={residentProfile}
          candidateCards={state.candidateCards}
          answerStatus={state.answerStatus}
          answer={state.answer}
          errorMessage={state.errorMessage}
          dialogIndex={state.dialogIndex}
          onAdvanceDialog={advanceDialog}
          onGoEvidence={goEvidence}
          onRetryAsk={retryAsk}
          onRetrySelection={resetSelection}
        />
      )

    case 'evidence':
      return (
        <RagEvidenceScreen
          answer={state.answer}
          evidence={state.evidence}
          showEvidence={state.showEvidence}
          onRevealEvidence={revealEvidence}
          onGoReward={goReward}
          onResetSelection={resetSelection}
        />
      )

    case 'reward':
      return (
        <RagRewardScreen
          profile={residentProfile}
          onGoQuiz={goQuiz}
        />
      )

    case 'quiz':
      return (
        <RagQuizScreen
          quizAnswered={state.quizAnswered}
          quizErrorMessage={state.quizErrorMessage}
          onChooseAnswer={chooseQuizAnswer}
          onGoDone={goDone}
        />
      )

    case 'done':
      return (
        <RagDoneScreen
          onNext={goNextAfterComplete}
        />
      )
  }
}
