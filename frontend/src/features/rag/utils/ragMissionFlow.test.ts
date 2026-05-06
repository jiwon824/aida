import { describe, expect, it } from 'vitest'

import type { RagEvidence } from '../types'
import {
  applyRagAnswerError,
  applyRagAnswerSuccess,
  canEnterEvidence,
  confirmSelectedRagSourceCard,
  createInitialRagMissionState,
  goToNextResidentStoryScene,
  goToCardSelect,
  goToEvidence,
  goToRegistrationComplete,
  isResidentStoryComplete,
  resetRagMissionSelection,
  retryRagAnswer,
  selectRagSourceCard,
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

describe('ragMissionFlow', () => {
  it('creates the initial mission state', () => {
    const state = createInitialRagMissionState()

    expect(state.step).toBe('intro')
    expect(state.selectedCard).toBeNull()
    expect(state.feedbackType).toBeNull()
    expect(state.residentStorySceneIndex).toBe(0)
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
    expect(next.feedbackType).toBeNull()
    expect(next.residentStorySceneIndex).toBe(0)
    expect(next.answerStatus).toBe('idle')
    expect(next.answer).toBe('')
    expect(next.evidence).toBeNull()
  })

  it('starts the resident-card story when the resident card is confirmed', () => {
    const selected = selectRagSourceCard(createInitialRagMissionState(), 'resident')
    const next = confirmSelectedRagSourceCard(selected)

    expect(next.step).toBe('resident-story')
    expect(next.selectedCard).toBe('resident')
    expect(next.answerStatus).toBe('loading')
    expect(next.residentStorySceneIndex).toBe(0)
    expect(next.feedbackType).toBeNull()
  })

  it('does not mutate the previous state when selecting a card', () => {
    const initial = createInitialRagMissionState()
    const next = selectRagSourceCard(initial, 'resident')

    expect(next).not.toBe(initial)
    expect(initial.selectedCard).toBeNull()
    expect(next.selectedCard).toBe('resident')
  })

  it('routes rumor and empty cards to selection feedback', () => {
    const initial = createInitialRagMissionState()

    const rumor = confirmSelectedRagSourceCard(selectRagSourceCard(initial, 'rumor'))
    const empty = confirmSelectedRagSourceCard(selectRagSourceCard(initial, 'empty'))

    expect(rumor.step).toBe('selection-feedback')
    expect(rumor.feedbackType).toBe('rumor')
    expect(empty.step).toBe('selection-feedback')
    expect(empty.feedbackType).toBe('empty')
  })

  it('keeps the current state when confirming without a selected card', () => {
    const initial = createInitialRagMissionState()

    expect(confirmSelectedRagSourceCard(initial)).toBe(initial)
  })

  it('clears stale answer and evidence when applying an answer error', () => {
    const answered = applyRagAnswerSuccess(createInitialRagMissionState(), {
      answer: '이전 답변',
      evidence,
    })
    const errored = applyRagAnswerError(answered, '다시 시도해 주세요.')

    expect(errored.step).toBe('answer')
    expect(errored.answerStatus).toBe('error')
    expect(errored.answer).toBe('')
    expect(errored.evidence).toBeNull()
    expect(errored.errorMessage).toBe('다시 시도해 주세요.')
  })

  it('allows retry only for failed resident-card answers', () => {
    const loading = confirmSelectedRagSourceCard(
      selectRagSourceCard(createInitialRagMissionState(), 'resident'),
    )

    expect(retryRagAnswer(loading)).toBe(loading)

    const errored = applyRagAnswerError(loading, '실패')
    const retrying = retryRagAnswer(errored)

    expect(retrying).not.toBe(errored)
    expect(retrying.step).toBe('answer')
    expect(retrying.answerStatus).toBe('loading')
    expect(retrying.errorMessage).toBe('')
  })

  it('moves through resident-card story scenes one step at a time', () => {
    const story = confirmSelectedRagSourceCard(
      selectRagSourceCard(createInitialRagMissionState(), 'resident'),
    )
    const next = goToNextResidentStoryScene(story)

    expect(next).not.toBe(story)
    expect(next.step).toBe('resident-story')
    expect(next.residentStorySceneIndex).toBe(1)
    expect(isResidentStoryComplete(next)).toBe(false)
  })

  it('does not enter evidence until resident-card story reaches the final scene', () => {
    const story = applyRagAnswerSuccess(
      confirmSelectedRagSourceCard(
        selectRagSourceCard(createInitialRagMissionState(), 'resident'),
      ),
      {
        answer: '주민등록 책에서 찾았어요.',
        evidence,
      },
    )

    expect(story.step).toBe('resident-story')
    expect(canEnterEvidence(story)).toBe(false)
    expect(goToEvidence(story)).toBe(story)
  })

  it('enters evidence after the final resident-card story scene', () => {
    let story = applyRagAnswerSuccess(
      confirmSelectedRagSourceCard(
        selectRagSourceCard(createInitialRagMissionState(), 'resident'),
      ),
      {
        answer: '주민등록 책에서 찾았어요.',
        evidence,
      },
    )

    for (let i = 0; i < 8; i += 1) {
      story = goToNextResidentStoryScene(story)
    }

    expect(story.residentStorySceneIndex).toBe(8)
    expect(isResidentStoryComplete(story)).toBe(true)
    expect(canEnterEvidence(story)).toBe(true)
    expect(goToEvidence(story).step).toBe('evidence')
  })

  it('blocks evidence entry until a successful answer has evidence', () => {
    const initial = createInitialRagMissionState()

    expect(canEnterEvidence(initial)).toBe(false)
    expect(goToEvidence(initial)).toBe(initial)
  })

  it('enters evidence after a successful answer with evidence', () => {
    const answered = applyRagAnswerSuccess(createInitialRagMissionState(), {
      answer: '주민등록 책에서 찾았어요.',
      evidence,
    })

    expect(canEnterEvidence(answered)).toBe(true)
    expect(goToEvidence(answered).step).toBe('evidence')
  })

  it('moves to registration complete only after evidence is shown', () => {
    const initial = createInitialRagMissionState()
    expect(goToRegistrationComplete(initial)).toBe(initial)

    const answered = applyRagAnswerSuccess(initial, {
      answer: '주민등록 책에서 찾았어요.',
      evidence,
    })
    const evidenceState = goToEvidence(answered)

    expect(goToRegistrationComplete(evidenceState).step).toBe('registration-complete')
  })

  it('resets the mission to card selection', () => {
    const answered = applyRagAnswerSuccess(createInitialRagMissionState(), {
      answer: '주민등록 책에서 찾았어요.',
      evidence,
    })

    const reset = resetRagMissionSelection(answered)

    expect(reset.step).toBe('card-select')
    expect(reset.selectedCard).toBeNull()
    expect(reset.feedbackType).toBeNull()
    expect(reset.residentStorySceneIndex).toBe(0)
    expect(reset.answerStatus).toBe('idle')
    expect(reset.answer).toBe('')
    expect(reset.evidence).toBeNull()
    expect(reset.errorMessage).toBe('')
  })
})
