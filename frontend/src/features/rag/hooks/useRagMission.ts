import { useCallback, useRef, useState } from 'react'

import { generateRagAnswer, type GenerateRagAnswerResponse } from '@/api/rag'

import type { MockRagMissionResponse } from '../data/mockRagMissionResponse'
import type { RagMissionState, RagSourceCardType } from '../types'
import { createRagMissionResponseFromAnswer } from '../utils/ragApiAdapters'
import {
  advanceRagDialog,
  applyRagAnswerError,
  applyRagAnswerSuccess,
  applyRagCandidateSearchError,
  applyRagCandidateSearchSuccess,
  chooseRagQuizAnswer,
  createInitialRagMissionState,
  goToCardSelect,
  goToSourceCardAdded,
  goToStoryOpening as moveToStoryOpening,
  goToDone as moveToDone,
  goToEvidence as moveToEvidence,
  goToQuiz as moveToQuiz,
  goToReward as moveToReward,
  resetRagMissionSelection,
  retryRagAnswer,
  revealRagEvidence,
  selectRagSourceCard,
  setRagScanPhase,
} from '../utils/ragMissionFlow'

const RAG_ASK_ERROR_MESSAGE = 'RAG 답변을 불러오지 못했어. 다시 시도해줘.'
const FAVORITE_FOOD_QUESTION = '내가 좋아하는 음식이 뭐야?'
const SEARCHING_DB_MS = 3000
const SCANNING_CARD_MS = 2500

export type AskRagMissionMock = () => Promise<MockRagMissionResponse>
export type AskRagCandidateSearchMock = () => Promise<GenerateRagAnswerResponse>

export type UseRagMissionOptions = {
  askRagMission?: AskRagMissionMock
  askCandidateSearch?: AskRagCandidateSearchMock
}

export type UseRagMissionResult = {
  state: RagMissionState
  goIntroNext: () => void
  selectCard: (cardType: RagSourceCardType) => void
  confirmSelectedCard: () => void
  previewSourceCard: (cardType: RagSourceCardType) => void
  selectResidentCardAndAsk: () => Promise<void>
  confirmSourceCardAdded: () => void
  retryAsk: () => Promise<void>
  advanceDialog: () => void
  goNextResidentStoryScene: () => void
  goStoryOpening: (dialogIndex?: number) => void
  goEvidence: () => void
  revealEvidence: () => void
  goReward: () => void
  goQuiz: () => void
  chooseQuizAnswer: (isCorrect: boolean) => void
  goDone: () => void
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

async function askCandidateSearchApi(): Promise<GenerateRagAnswerResponse> {
  return generateRagAnswer({
    question: FAVORITE_FOOD_QUESTION,
    answerMode: 'WITHOUT_USER_CARD',
  })
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, ms)
  })
}

export function useRagMission(
  options: UseRagMissionOptions = {},
): UseRagMissionResult {
  const [state, setState] = useState<RagMissionState>(() => createInitialRagMissionState())
  const stateRef = useRef(state)
  const runIdRef = useRef(0)
  const scanFinishedRef = useRef(false)
  const searchDelayFinishedRef = useRef(false)
  const askRagMission = options.askRagMission ?? askRagMissionApi
  const askCandidateSearch = options.askCandidateSearch ?? askCandidateSearchApi

  const setMissionState = useCallback((nextState: RagMissionState) => {
    stateRef.current = nextState
    setState(nextState)
  }, [])

  const isCurrentRun = useCallback((runId: number) => runIdRef.current === runId, [])

  const runScanningPhase = useCallback(
    async (runId: number, selectedCard: RagSourceCardType) => {
      if (!isCurrentRun(runId)) return
      setMissionState(setRagScanPhase(stateRef.current, 'scanning-card'))

      await wait(SCANNING_CARD_MS)
      if (!isCurrentRun(runId)) return
      scanFinishedRef.current = true

      if (selectedCard === 'resident' && stateRef.current.answerStatus === 'loading') {
        return
      }

      setMissionState(setRagScanPhase(stateRef.current, 'done'))
    },
    [isCurrentRun, setMissionState],
  )

  const runScan = useCallback(
    async (runId: number, selectedCard: RagSourceCardType) => {
      await wait(SEARCHING_DB_MS)
      if (!isCurrentRun(runId)) return

      searchDelayFinishedRef.current = true

      if (selectedCard === 'resident' && stateRef.current.candidateStatus === 'loading') {
        return
      }

      if (selectedCard === 'resident' && stateRef.current.candidateStatus === 'error') {
        return
      }

      await runScanningPhase(runId, selectedCard)
    },
    [isCurrentRun, runScanningPhase],
  )

  const runAsk = useCallback(
    async (runId: number) => {
      try {
        const result = await askRagMission()
        if (!isCurrentRun(runId)) return

        setMissionState(applyRagAnswerSuccess(stateRef.current, result))

        if (scanFinishedRef.current && stateRef.current.scanPhase !== 'done') {
          setMissionState(setRagScanPhase(stateRef.current, 'done'))
        }
      } catch {
        if (!isCurrentRun(runId)) return
        setMissionState(applyRagAnswerError(stateRef.current, RAG_ASK_ERROR_MESSAGE))
        if (scanFinishedRef.current && stateRef.current.scanPhase !== 'done') {
          setMissionState(setRagScanPhase(stateRef.current, 'done'))
        }
      }
    },
    [askRagMission, isCurrentRun, setMissionState],
  )

  const runCandidateSearch = useCallback(
    async (runId: number) => {
      try {
        const result = await askCandidateSearch()
        if (!isCurrentRun(runId)) return

        setMissionState(applyRagCandidateSearchSuccess(stateRef.current, {
          answer: result.answer,
          candidateCards: result.candidateCards,
          selectedCard: result.selectedCard,
        }))

        const selectedCard = stateRef.current.selectedCard
        if (
          selectedCard &&
          searchDelayFinishedRef.current &&
          stateRef.current.scanPhase === 'searching-db'
        ) {
          await runScanningPhase(runId, selectedCard)
        }
      } catch {
        if (!isCurrentRun(runId)) return
        setMissionState(applyRagCandidateSearchError(stateRef.current))
      }
    },
    [askCandidateSearch, isCurrentRun, runScanningPhase, setMissionState],
  )

  const startSelection = useCallback(
    (cardType: RagSourceCardType) => {
      if (stateRef.current.answerStatus === 'loading') return

      const runId = runIdRef.current + 1
      runIdRef.current = runId
      scanFinishedRef.current = false
      searchDelayFinishedRef.current = false

      setMissionState(selectRagSourceCard(stateRef.current, cardType))

      void runScan(runId, cardType)
      if (cardType === 'resident') {
        void runCandidateSearch(runId)
        void runAsk(runId)
      }
    },
    [runAsk, runCandidateSearch, runScan, setMissionState],
  )

  const goIntroNext = useCallback(() => {
    runIdRef.current += 1
    setMissionState(goToCardSelect(stateRef.current))
  }, [setMissionState])

  const confirmSelectedCard = useCallback(() => {
    if (!stateRef.current.selectedCard) return
    startSelection(stateRef.current.selectedCard)
  }, [startSelection])

  const previewSourceCard = useCallback((cardType: RagSourceCardType) => {
    if (stateRef.current.answerStatus === 'loading') return
    runIdRef.current += 1
    scanFinishedRef.current = false
    searchDelayFinishedRef.current = false
    setMissionState(goToSourceCardAdded(stateRef.current, cardType))
  }, [setMissionState])

  const selectResidentCardAndAsk = useCallback(async () => {
    previewSourceCard('resident')
  }, [previewSourceCard])

  const confirmSourceCardAdded = useCallback(() => {
    if (!stateRef.current.selectedCard) return
    startSelection(stateRef.current.selectedCard)
  }, [startSelection])

  const retryAsk = useCallback(async () => {
    if (stateRef.current.answerStatus === 'loading') return

    const retrying = retryRagAnswer(stateRef.current)
    if (retrying === stateRef.current) return

    const runId = runIdRef.current + 1
    runIdRef.current = runId
    scanFinishedRef.current = false
    searchDelayFinishedRef.current = false
    setMissionState(retrying)
    void runScan(runId, 'resident')
    void runCandidateSearch(runId)
    await runAsk(runId)
  }, [runAsk, runCandidateSearch, runScan, setMissionState])

  const advanceDialog = useCallback(() => {
    setMissionState(advanceRagDialog(stateRef.current))
  }, [setMissionState])

  const goEvidence = useCallback(() => {
    setMissionState(moveToEvidence(stateRef.current))
  }, [setMissionState])

  const goStoryOpening = useCallback((dialogIndex = 5) => {
    runIdRef.current += 1
    setMissionState(moveToStoryOpening(stateRef.current, dialogIndex))
  }, [setMissionState])

  const revealEvidence = useCallback(() => {
    setMissionState(revealRagEvidence(stateRef.current))
  }, [setMissionState])

  const goReward = useCallback(() => {
    setMissionState(moveToReward(stateRef.current))
  }, [setMissionState])

  const goQuiz = useCallback(() => {
    setMissionState(moveToQuiz(stateRef.current))
  }, [setMissionState])

  const chooseQuizAnswer = useCallback(
    (isCorrect: boolean) => {
      setMissionState(chooseRagQuizAnswer(stateRef.current, isCorrect))
    },
    [setMissionState],
  )

  const goDone = useCallback(() => {
    setMissionState(moveToDone(stateRef.current))
  }, [setMissionState])

  const resetSelection = useCallback(() => {
    runIdRef.current += 1
    setMissionState(resetRagMissionSelection(stateRef.current))
  }, [setMissionState])

  return {
    state,
    goIntroNext,
    selectCard: startSelection,
    confirmSelectedCard,
    previewSourceCard,
    selectResidentCardAndAsk,
    confirmSourceCardAdded,
    retryAsk,
    advanceDialog,
    goNextResidentStoryScene: advanceDialog,
    goStoryOpening,
    goEvidence,
    revealEvidence,
    goReward,
    goQuiz,
    chooseQuizAnswer,
    goDone,
    goRegistrationComplete: goReward,
    resetSelection,
  }
}
