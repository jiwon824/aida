import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { fetchRagUserCard, generateRagAnswer, saveRagUserCard } from '@/api/rag'
import { loadStoryProfileDraft } from '@/features/story/utils/storyProfileDraft'

import RagAnswerScreen from '../components/RagAnswerScreen'
import RagCardSelectScreen from '../components/RagCardSelectScreen'
import RagEvidenceScreen from '../components/RagEvidenceScreen'
import RagIntroScreen from '../components/RagIntroScreen'
import RagRegistrationCompleteScreen from '../components/RagRegistrationCompleteScreen'
import RagResidentStoryScreen from '../components/RagResidentStoryScreen'
import RagSelectionFeedbackScreen from '../components/RagSelectionFeedbackScreen'
import { RAG_RESIDENT_STORY_SCENES } from '../data/ragResidentStoryScenes'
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
    goNextResidentStoryScene,
    goEvidence,
    goRegistrationComplete,
    resetSelection,
  } = useRagMission({ askRagMission })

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

    case 'selection-feedback':
      if (!state.feedbackType) {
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
        <RagSelectionFeedbackScreen
          feedbackType={state.feedbackType}
          onRetry={resetSelection}
        />
      )

    case 'resident-story': {
      const scene = RAG_RESIDENT_STORY_SCENES[state.residentStorySceneIndex]

      if (!scene) {
        return null
      }

      return (
        <RagResidentStoryScreen
          scene={scene}
          profile={residentProfile}
          isAnswerReady={state.answerStatus === 'success' && state.evidence !== null}
          onNext={goNextResidentStoryScene}
          onGoEvidence={goEvidence}
        />
      )
    }

    case 'answer':
      return (
        <RagAnswerScreen
          answerStatus={state.answerStatus}
          answer={state.answer}
          errorMessage={state.errorMessage}
          onRetryAsk={retryAsk}
          onGoEvidence={goEvidence}
          onResetSelection={resetSelection}
        />
      )

    case 'evidence':
      return (
        <RagEvidenceScreen
          answer={state.answer}
          evidence={state.evidence}
          onGoRegistrationComplete={goRegistrationComplete}
          onResetSelection={resetSelection}
        />
      )

    case 'registration-complete':
      return (
        <RagRegistrationCompleteScreen
          profile={residentProfile}
          onNext={goNextAfterComplete}
        />
      )
  }
}
