import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import RagAnswerScreen from '../components/RagAnswerScreen'
import RagCardSelectScreen from '../components/RagCardSelectScreen'
import RagEvidenceScreen from '../components/RagEvidenceScreen'
import RagIntroScreen from '../components/RagIntroScreen'
import RagRegistrationCompleteScreen from '../components/RagRegistrationCompleteScreen'
import RagResidentStoryScreen from '../components/RagResidentStoryScreen'
import RagSelectionFeedbackScreen from '../components/RagSelectionFeedbackScreen'
import { MOCK_RESIDENT_PROFILE } from '../data/mockResidentProfile'
import { RAG_RESIDENT_STORY_SCENES } from '../data/ragResidentStoryScenes'
import { useRagMission } from '../hooks/useRagMission'
import './rag.css'

export default function RagPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [cardSelectionEnabled, setCardSelectionEnabled] = useState(false)
  const fromStory = searchParams.get('fromStory') === '1'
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
  } = useRagMission()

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
          profile={MOCK_RESIDENT_PROFILE}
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
          profile={MOCK_RESIDENT_PROFILE}
          onNext={goNextAfterComplete}
        />
      )
  }
}
