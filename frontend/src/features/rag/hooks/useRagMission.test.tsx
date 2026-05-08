/* eslint-disable react-hooks/rules-of-hooks */
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { GenerateRagAnswerResponse, RagInputCard } from '@/api/rag'

import { MOCK_RAG_MISSION_RESPONSE } from '../data/mockRagMissionResponse'
import { useRagMission, type UseRagMissionOptions } from './useRagMission'

type StateInitializer<T> = T | (() => T)

let stateCursor = 0
let refCursor = 0
let states: unknown[] = []
let refs: Array<{ current: unknown }> = []

vi.mock('react', () => ({
  useCallback: <T extends (...args: never[]) => unknown>(callback: T) => callback,
  useRef: <T,>(initialValue: T) => {
    const index = refCursor
    refCursor += 1

    if (!refs[index]) {
      refs[index] = { current: initialValue }
    }

    return refs[index]
  },
  useState: <T,>(initialValue: StateInitializer<T>) => {
    const index = stateCursor
    stateCursor += 1

    if (states[index] === undefined) {
      states[index] =
        typeof initialValue === 'function'
          ? (initialValue as () => T)()
          : initialValue
    }

    const setState = (nextState: T) => {
      states[index] = nextState
    }

    return [states[index], setState] as const
  },
}))

function renderUseRagMission(options?: UseRagMissionOptions) {
  stateCursor = 0
  refCursor = 0
  return useRagMission(options)
}

const candidateCard: RagInputCard = {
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

const candidateResponse: GenerateRagAnswerResponse = {
  answerMode: 'WITHOUT_USER_CARD',
  answer: '민준 카드를 찾았어요.',
  candidateCards: [candidateCard],
  selectedCard: candidateCard,
  retrievedSources: [
    { cardId: candidateCard.cardId, key: 'favoriteFood', label: '좋아하는 음식', value: '김치볶음밥' },
  ],
  usedUserCard: false,
  selectableTexts: ['민준', '김치볶음밥'],
}

async function flushPromises() {
  await Promise.resolve()
  await Promise.resolve()
}

describe('useRagMission', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    stateCursor = 0
    refCursor = 0
    states = []
    refs = []
    vi.clearAllMocks()
  })

  it('creates the initial mission state and moves to card selection', () => {
    let hook = renderUseRagMission()

    expect(hook.state.step).toBe('intro')
    expect(hook.state.scanPhase).toBe('idle')

    hook.goIntroNext()
    hook = renderUseRagMission()

    expect(hook.state.step).toBe('card-select')
  })

  it('runs the feedback scan for wrong cards without calling the RAG API', async () => {
    const askRagMission = vi.fn().mockResolvedValue(MOCK_RAG_MISSION_RESPONSE)
    let hook = renderUseRagMission({ askRagMission })

    hook.selectCard('rumor')
    hook = renderUseRagMission({ askRagMission })

    expect(hook.state.step).toBe('card-feedback')
    expect(hook.state.selectedCard).toBe('rumor')
    expect(hook.state.scanPhase).toBe('searching-db')
    expect(askRagMission).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(3000)
    hook = renderUseRagMission({ askRagMission })
    expect(hook.state.scanPhase).toBe('scanning-card')

    await vi.advanceTimersByTimeAsync(2500)
    hook = renderUseRagMission({ askRagMission })
    expect(hook.state.scanPhase).toBe('done')
  })

  it('runs the resident-card API and finishes after scan and answer are both ready', async () => {
    const askRagMission = vi.fn().mockResolvedValue(MOCK_RAG_MISSION_RESPONSE)
    const askCandidateSearch = vi.fn().mockResolvedValue(candidateResponse)
    let hook = renderUseRagMission({ askRagMission, askCandidateSearch })

    hook.selectCard('resident')
    hook = renderUseRagMission({ askRagMission, askCandidateSearch })

    expect(askCandidateSearch).toHaveBeenCalledTimes(1)
    expect(askRagMission).toHaveBeenCalledTimes(1)
    expect(hook.state.candidateStatus).toBe('loading')
    expect(hook.state.answerStatus).toBe('loading')
    expect(hook.state.scanPhase).toBe('searching-db')

    await flushPromises()
    hook = renderUseRagMission({ askRagMission, askCandidateSearch })
    expect(hook.state.candidateStatus).toBe('success')
    expect(hook.state.candidateCards).toEqual([candidateCard])
    expect(hook.state.answerStatus).toBe('success')
    expect(hook.state.answer).toBe(MOCK_RAG_MISSION_RESPONSE.answer)
    expect(hook.state.scanPhase).toBe('searching-db')

    await vi.advanceTimersByTimeAsync(5500)
    hook = renderUseRagMission({ askRagMission, askCandidateSearch })
    expect(hook.state.scanPhase).toBe('done')
  })

  it('moves through evidence, reward, quiz, and done', () => {
    let hook = renderUseRagMission()

    states[0] = {
      ...hook.state,
      step: 'card-feedback',
      selectedCard: 'resident',
      scanPhase: 'done',
      answerStatus: 'success',
      answer: MOCK_RAG_MISSION_RESPONSE.answer,
      evidence: MOCK_RAG_MISSION_RESPONSE.evidence,
    }
    refs[0] = { current: states[0] }
    hook = renderUseRagMission()

    hook.goEvidence()
    hook = renderUseRagMission()
    expect(hook.state.step).toBe('evidence')
    expect(hook.state.showEvidence).toBe(false)

    hook.revealEvidence()
    hook = renderUseRagMission()
    expect(hook.state.showEvidence).toBe(true)

    hook.goReward()
    hook = renderUseRagMission()
    expect(hook.state.step).toBe('reward')

    hook.goQuiz()
    hook = renderUseRagMission()
    expect(hook.state.step).toBe('quiz')

    hook.chooseQuizAnswer(true)
    hook = renderUseRagMission()
    expect(hook.state.quizAnswered).toBe(true)

    hook.goDone()
    hook = renderUseRagMission()
    expect(hook.state.step).toBe('done')
  })
})
