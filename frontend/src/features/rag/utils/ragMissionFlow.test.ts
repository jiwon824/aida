/* eslint-disable @typescript-eslint/no-unused-vars */
import { describe, expect, it } from 'vitest'

import type { RagEvidence } from '../types'
import {
  advanceRagDialog,
  applyRagAnswerError,
  applyRagAnswerSuccess,
  applyRagCandidateSearchError,
  applyRagCandidateSearchSuccess,
  chooseRagQuizAnswer,
  createInitialRagMissionState,
  goToCardSelect,
  goToDone,
  goToEvidence,
  goToQuiz,
  goToReward,
  goToStoryOpening,
  revealRagEvidence,
  resetRagMissionSelection,
  selectRagSourceCard,
  setRagScanPhase,
} from './ragMissionFlow'

const evidence: RagEvidence = {
  sourceId: 'resident-card',
  title: '주민 카드',
  fields: [
    {
      key: 'nickname',
      label: '닉네임',
      value: '아이다',
      highlighted: true,
    },
  ],
}

const candidateCard = {
  cardId: 'villager-minjun',
  cardType: 'VILLAGER_CARD',
  ownerType: 'VILLAGER',
  ownerName: '민준',
  title: '주민 카드',
  rawText: '민준이는 김치볶음밥을 좋아해.',
  items: [
    { key: 'favoriteFood', label: '좋아하는 음식', value: '김치볶음밥' },
  ],
}

describe('ragMissionFlow', () => {
  it('creates the initial wire-style mission state', () => {
    const state = createInitialRagMissionState()

    expect(state.step).toBe('intro')
    expect(state.selectedCard).toBeNull()
    expect(state.scanPhase).toBe('idle')
    expect(state.dialogIndex).toBe(0)
    expect(state.showEvidence).toBe(false)
    expect(state.quizAnswered).toBe(false)
    expect(state.candidateStatus).toBe('idle')
    expect(state.candidateCards).toEqual([])
    expect(state.candidateAnswer).toBe('')
    expect(state.candidateSelectedCard).toBeNull()
    expect(state.answerStatus).toBe('idle')
    expect(state.answer).toBe('')
    expect(state.evidence).toBeNull()
    expect(state.errorMessage).toBe('')
  })

  it('moves from intro to card selection and clears previous mission data', () => {
    const answered = applyRagAnswerSuccess(createInitialRagMissionState(), {
      answer: '이전 답변',
      evidence,
    })

    const next = goToCardSelect(answered)

    expect(next.step).toBe('card-select')
    expect(next.selectedCard).toBeNull()
    expect(next.scanPhase).toBe('idle')
    expect(next.dialogIndex).toBe(0)
    expect(next.showEvidence).toBe(false)
    expect(next.quizAnswered).toBe(false)
    expect(next.candidateStatus).toBe('idle')
    expect(next.candidateCards).toEqual([])
    expect(next.answerStatus).toBe('idle')
    expect(next.answer).toBe('')
    expect(next.evidence).toBeNull()
  })

  it('selects any source card and enters the feedback search phase', () => {
    const next = selectRagSourceCard(createInitialRagMissionState(), 'resident')

    expect(next.step).toBe('card-feedback')
    expect(next.selectedCard).toBe('resident')
    expect(next.scanPhase).toBe('searching-db')
    expect(next.dialogIndex).toBe(0)
    expect(next.candidateStatus).toBe('loading')
    expect(next.answerStatus).toBe('loading')
  })

  it('stores candidate cards from the preliminary RAG search', () => {
    const loading = selectRagSourceCard(createInitialRagMissionState(), 'resident')
    const next = applyRagCandidateSearchSuccess(loading, {
      answer: '민준 카드를 찾았어요.',
      candidateCards: [candidateCard],
      selectedCard: candidateCard,
    })

    expect(next.step).toBe('card-feedback')
    expect(next.candidateStatus).toBe('success')
    expect(next.candidateCards).toEqual([candidateCard])
    expect(next.candidateAnswer).toBe('민준 카드를 찾았어요.')
    expect(next.candidateSelectedCard).toEqual(candidateCard)
  })

  it('keeps the final answer flow available when candidate search fails', () => {
    const loading = selectRagSourceCard(createInitialRagMissionState(), 'resident')
    const next = applyRagCandidateSearchError(loading)

    expect(next.step).toBe('card-feedback')
    expect(next.candidateStatus).toBe('error')
    expect(next.candidateCards).toEqual([])
    expect(next.answerStatus).toBe('loading')
  })

  it('moves scan phases and resets dialogue index per phase', () => {
    const searching = selectRagSourceCard(createInitialRagMissionState(), 'resident')
    const scanning = setRagScanPhase(advanceRagDialog(searching), 'scanning-card')
    const done = setRagScanPhase(advanceRagDialog(scanning), 'done')

    expect(scanning.scanPhase).toBe('scanning-card')
    expect(scanning.dialogIndex).toBe(0)
    expect(done.scanPhase).toBe('done')
    expect(done.dialogIndex).toBe(0)
  })

  it('stores the API answer and evidence without leaving the feedback screen', () => {
    const loading = selectRagSourceCard(createInitialRagMissionState(), 'resident')
    const next = applyRagAnswerSuccess(loading, {
      answer: '주민등록 책에서 찾았어요.',
      evidence,
    })

    expect(next.step).toBe('card-feedback')
    expect(next.answerStatus).toBe('success')
    expect(next.answer).toBe('주민등록 책에서 찾았어요.')
    expect(next.evidence).toEqual(evidence)
  })

  it('enters evidence hidden first after a successful resident answer', () => {
    const answered = applyRagAnswerSuccess(
      setRagScanPhase(selectRagSourceCard(createInitialRagMissionState(), 'resident'), 'done'),
      {
        answer: '주민등록 책에서 찾았어요.',
        evidence,
      },
    )

    const next = goToEvidence(answered)

    expect(next.step).toBe('evidence')
    expect(next.showEvidence).toBe(false)
    expect(next.dialogIndex).toBe(0)
  })

  it('reveals evidence, then moves to reward, quiz, and done', () => {
    const evidenceState = goToEvidence(
      applyRagAnswerSuccess(
        setRagScanPhase(selectRagSourceCard(createInitialRagMissionState(), 'resident'), 'done'),
        {
          answer: '주민등록 책에서 찾았어요.',
          evidence,
        },
      ),
    )

    const revealed = revealRagEvidence(evidenceState)
    const reward = goToReward(revealed)
    const quiz = goToQuiz(reward)
    const answeredQuiz = chooseRagQuizAnswer(quiz, true)
    const done = goToDone(answeredQuiz)

    expect(revealed.showEvidence).toBe(true)
    expect(reward.step).toBe('reward')
    expect(quiz.step).toBe('quiz')
    expect(answeredQuiz.quizAnswered).toBe(true)
    expect(done.step).toBe('done')
  })

  it('moves from the resident evidence explanation dialogue to reward', () => {
    const explanation = advanceRagDialog(advanceRagDialog(
      applyRagAnswerSuccess(
        setRagScanPhase(selectRagSourceCard(createInitialRagMissionState(), 'resident'), 'done'),
        {
          answer: 'äºŒì‡°??ê¹…ì¤‰ ï§¢ë‚†ë¿‰??ï§¡ì– ë¸¯?ëŒìŠ‚.',
          evidence,
        },
      ),
    ))

    const reward = goToReward(explanation)

    expect(explanation.step).toBe('card-feedback')
    expect(explanation.dialogIndex).toBe(2)
    expect(reward.step).toBe('reward')
    expect(reward.dialogIndex).toBe(0)
  })

  it('moves from rumor and empty result explanations to reward', () => {
    const rumorResult = advanceRagDialog(
      setRagScanPhase(selectRagSourceCard(createInitialRagMissionState(), 'rumor'), 'done'),
    )
    const emptyResult = advanceRagDialog(
      setRagScanPhase(selectRagSourceCard(createInitialRagMissionState(), 'empty'), 'done'),
    )

    const rumorReward = goToReward(rumorResult)
    const emptyReward = goToReward(emptyResult)

    expect(rumorResult.dialogIndex).toBe(1)
    expect(rumorReward.step).toBe('reward')
    expect(rumorReward.selectedCard).toBe('rumor')
    expect(emptyResult.dialogIndex).toBe(1)
    expect(emptyReward.step).toBe('reward')
    expect(emptyReward.selectedCard).toBe('empty')
  })

  it('enters the RAG story opening without using debug state', () => {
    const reward = goToReward(revealRagEvidence(goToEvidence(
      applyRagAnswerSuccess(
        setRagScanPhase(selectRagSourceCard(createInitialRagMissionState(), 'resident'), 'done'),
        {
          answer: '주민등록 책에서 찾았어요.',
          evidence,
        },
      ),
    )))

    const story = goToStoryOpening(reward)
    const nextStory = goToStoryOpening(story, 10)

    expect(story.step).toBe('story-opening')
    expect(story.dialogIndex).toBe(5)
    expect(nextStory.step).toBe('story-opening')
    expect(nextStory.dialogIndex).toBe(10)
  })

  it('does not finish the quiz when the wrong answer is selected', () => {
    const evidenceState = goToEvidence(
      applyRagAnswerSuccess(
        setRagScanPhase(selectRagSourceCard(createInitialRagMissionState(), 'resident'), 'done'),
        {
          answer: '주민등록 책에서 찾았어요.',
          evidence,
        },
      ),
    )
    const quiz = goToQuiz(goToReward(revealRagEvidence(evidenceState)))
    const next = chooseRagQuizAnswer(quiz, false)

    expect(next.quizAnswered).toBe(false)
    expect(next.quizErrorMessage).toBe('다시 생각해 볼까요? AI는 무엇을 보고 대답해야 할까요?')
  })

  it('resets the mission to card selection', () => {
    const answered = applyRagAnswerSuccess(createInitialRagMissionState(), {
      answer: '주민등록 책에서 찾았어요.',
      evidence,
    })

    const reset = resetRagMissionSelection(answered)

    expect(reset.step).toBe('card-select')
    expect(reset.selectedCard).toBeNull()
    expect(reset.scanPhase).toBe('idle')
    expect(reset.dialogIndex).toBe(0)
    expect(reset.showEvidence).toBe(false)
    expect(reset.quizAnswered).toBe(false)
    expect(reset.candidateStatus).toBe('idle')
    expect(reset.candidateCards).toEqual([])
    expect(reset.answerStatus).toBe('idle')
    expect(reset.answer).toBe('')
    expect(reset.evidence).toBeNull()
    expect(reset.errorMessage).toBe('')
  })
})
