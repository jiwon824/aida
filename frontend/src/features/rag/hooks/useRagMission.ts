import { useCallback, useRef, useState } from 'react'

import { generateRagAnswer } from '@/api/rag'

import type { MockRagMissionResponse } from '../data/mockRagMissionResponse'
import type { RagMissionState, RagSourceCardType } from '../types'
import { createRagMissionResponseFromAnswer } from '../utils/ragApiAdapters'
import {
  applyRagAnswerError,
  applyRagAnswerSuccess,
  confirmSelectedRagSourceCard,
  createInitialRagMissionState,
  goToCardSelect,
  goToEvidence as moveToEvidence,
  goToNextResidentStoryScene as moveToNextResidentStoryScene,
  goToRegistrationComplete as moveToRegistrationComplete,
  resetRagMissionSelection,
  retryRagAnswer,
  selectRagSourceCard,
} from '../utils/ragMissionFlow'

const RAG_ASK_ERROR_MESSAGE = 'RAG 답변을 불러오지 못했어. 다시 시도해줘.'
const FAVORITE_FOOD_QUESTION = '내가 좋아하는 음식이 뭐야?'

export type AskRagMissionMock = () => Promise<MockRagMissionResponse>

export type UseRagMissionOptions = {
  askRagMission?: AskRagMissionMock
}

export type UseRagMissionResult = {
  state: RagMissionState
  goIntroNext: () => void
  selectCard: (cardType: RagSourceCardType) => void
  confirmSelectedCard: () => void
  selectResidentCardAndAsk: () => Promise<void>
  retryAsk: () => Promise<void>
  goNextResidentStoryScene: () => void
  goEvidence: () => void
  goRegistrationComplete: () => void
  resetSelection: () => void
}

async function askRagMissionApi(): Promise<MockRagMissionResponse> {
  const response = await generateRagAnswer({
    question: FAVORITE_FOOD_QUESTION,
    answerMode: 'WITH_USER_CARD',
  })

  return createRagMissionResponseFromAnswer(response)
}

export function useRagMission(
  options: UseRagMissionOptions = {},
): UseRagMissionResult {
  const [state, setState] = useState<RagMissionState>(() => createInitialRagMissionState())
  const stateRef = useRef(state)
  const askRagMission = options.askRagMission ?? askRagMissionApi

  const setMissionState = useCallback((nextState: RagMissionState) => {
    stateRef.current = nextState
    setState(nextState)
  }, [])

  const goIntroNext = useCallback(() => {
    setMissionState(goToCardSelect(stateRef.current))
  }, [setMissionState])

  const selectCard = useCallback(
    (cardType: RagSourceCardType) => {
      setMissionState(selectRagSourceCard(stateRef.current, cardType))
    },
    [setMissionState],
  )

  const confirmSelectedCard = useCallback(() => {
    setMissionState(confirmSelectedRagSourceCard(stateRef.current))
  }, [setMissionState])

  const goEvidence = useCallback(() => {
    setMissionState(moveToEvidence(stateRef.current))
  }, [setMissionState])

  const goNextResidentStoryScene = useCallback(() => {
    setMissionState(moveToNextResidentStoryScene(stateRef.current))
  }, [setMissionState])

  const goRegistrationComplete = useCallback(() => {
    setMissionState(moveToRegistrationComplete(stateRef.current))
  }, [setMissionState])

  const resetSelection = useCallback(() => {
    setMissionState(resetRagMissionSelection(stateRef.current))
  }, [setMissionState])

  const runAsk = useCallback(
    async (loadingState: RagMissionState) => {
      setMissionState(loadingState)

      try {
        const result = await askRagMission()
        setMissionState(applyRagAnswerSuccess(stateRef.current, result))
      } catch {
        setMissionState(applyRagAnswerError(stateRef.current, RAG_ASK_ERROR_MESSAGE))
      }
    },
    [askRagMission, setMissionState],
  )

  const selectResidentCardAndAsk = useCallback(async () => {
    if (stateRef.current.answerStatus === 'loading') return

    const selected = selectRagSourceCard(stateRef.current, 'resident')
    const loadingState = confirmSelectedRagSourceCard(selected)

    if (loadingState === selected || loadingState.answerStatus !== 'loading') {
      setMissionState(loadingState)
      return
    }

    await runAsk(loadingState)
  }, [runAsk, setMissionState])

  const retryAsk = useCallback(async () => {
    if (stateRef.current.answerStatus === 'loading') return

    const loadingState = retryRagAnswer(stateRef.current)

    if (loadingState === stateRef.current || loadingState.answerStatus !== 'loading') {
      return
    }

    await runAsk(loadingState)
  }, [runAsk])

  return {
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
  }
}
