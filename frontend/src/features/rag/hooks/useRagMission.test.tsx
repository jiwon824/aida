import { beforeEach, describe, expect, it, vi } from 'vitest'

import { MOCK_RAG_MISSION_RESPONSE } from '../data/mockRagMissionResponse'
import type { RagMissionState } from '../types'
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

describe('useRagMission', () => {
  beforeEach(() => {
    stateCursor = 0
    refCursor = 0
    states = []
    refs = []
    vi.clearAllMocks()
  })

  it('creates the initial mission state', () => {
    const hook = renderUseRagMission()

    expect(hook.state.step).toBe('intro')
    expect(hook.state.answerStatus).toBe('idle')
    expect(hook.state.selectedCard).toBeNull()
    expect(hook.state.residentStorySceneIndex).toBe(0)
  })

  it('moves from intro to card selection', () => {
    let hook = renderUseRagMission()

    hook.goIntroNext()
    hook = renderUseRagMission()

    expect(hook.state.step).toBe('card-select')
  })

  it('selects a source card', () => {
    let hook = renderUseRagMission()

    hook.selectCard('rumor')
    hook = renderUseRagMission()

    expect(hook.state.selectedCard).toBe('rumor')
  })

  it('routes rumor and empty selections to feedback', () => {
    let hook = renderUseRagMission()

    hook.selectCard('rumor')
    hook = renderUseRagMission()
    hook.confirmSelectedCard()
    hook = renderUseRagMission()

    expect(hook.state.step).toBe('selection-feedback')
    expect(hook.state.feedbackType).toBe('rumor')

    hook.resetSelection()
    hook = renderUseRagMission()
    hook.selectCard('empty')
    hook = renderUseRagMission()
    hook.confirmSelectedCard()
    hook = renderUseRagMission()

    expect(hook.state.step).toBe('selection-feedback')
    expect(hook.state.feedbackType).toBe('empty')
  })

  it('starts the resident-card story and applies the successful mock answer', async () => {
    const askRagMission = vi.fn().mockResolvedValue(MOCK_RAG_MISSION_RESPONSE)
    let hook = renderUseRagMission({ askRagMission })

    await hook.selectResidentCardAndAsk()
    hook = renderUseRagMission({ askRagMission })

    expect(askRagMission).toHaveBeenCalledTimes(1)
    expect(hook.state.step).toBe('resident-story')
    expect(hook.state.selectedCard).toBe('resident')
    expect(hook.state.residentStorySceneIndex).toBe(0)
    expect(hook.state.answerStatus).toBe('success')
    expect(hook.state.answer).toBe(MOCK_RAG_MISSION_RESPONSE.answer)
    expect(hook.state.evidence).toEqual(MOCK_RAG_MISSION_RESPONSE.evidence)
  })

  it('ignores duplicate ask requests while loading', async () => {
    let resolveAsk: (value: typeof MOCK_RAG_MISSION_RESPONSE) => void = () => {}
    const askRagMission = vi.fn(
      () =>
        new Promise<typeof MOCK_RAG_MISSION_RESPONSE>((resolve) => {
          resolveAsk = resolve
        }),
    )
    let hook = renderUseRagMission({ askRagMission })

    const first = hook.selectResidentCardAndAsk()
    hook = renderUseRagMission({ askRagMission })
    const second = hook.selectResidentCardAndAsk()

    expect(askRagMission).toHaveBeenCalledTimes(1)

    resolveAsk(MOCK_RAG_MISSION_RESPONSE)
    await first
    await second
    hook = renderUseRagMission({ askRagMission })

    expect(hook.state.answerStatus).toBe('success')
  })

  it('applies an error state when the mock ask fails', async () => {
    const askRagMission = vi.fn().mockRejectedValue(new Error('mock failure'))
    let hook = renderUseRagMission({ askRagMission })

    await hook.selectResidentCardAndAsk()
    hook = renderUseRagMission({ askRagMission })

    expect(hook.state.answerStatus).toBe('error')
    expect(hook.state.answer).toBe('')
    expect(hook.state.evidence).toBeNull()
    expect(hook.state.errorMessage).toBe(
      'RAG 답변을 불러오지 못했어. 다시 시도해줘.',
    )
  })

  it('retries after a failed resident-card answer', async () => {
    const askRagMission = vi
      .fn()
      .mockRejectedValueOnce(new Error('mock failure'))
      .mockResolvedValueOnce(MOCK_RAG_MISSION_RESPONSE)
    let hook = renderUseRagMission({ askRagMission })

    await hook.selectResidentCardAndAsk()
    hook = renderUseRagMission({ askRagMission })

    await hook.retryAsk()
    hook = renderUseRagMission({ askRagMission })

    expect(askRagMission).toHaveBeenCalledTimes(2)
    expect(hook.state.answerStatus).toBe('success')
  })

  it('moves through resident-card story, evidence, registration complete, and reset states', async () => {
    const askRagMission = vi.fn().mockResolvedValue(MOCK_RAG_MISSION_RESPONSE)
    let hook = renderUseRagMission({ askRagMission })

    await hook.selectResidentCardAndAsk()
    hook = renderUseRagMission({ askRagMission })

    hook.goEvidence()
    hook = renderUseRagMission({ askRagMission })

    expect(hook.state.step).toBe('resident-story')

    for (let i = 0; i < 8; i += 1) {
      hook.goNextResidentStoryScene()
      hook = renderUseRagMission({ askRagMission })
    }

    expect(hook.state.residentStorySceneIndex).toBe(8)

    hook.goEvidence()
    hook = renderUseRagMission({ askRagMission })

    expect(hook.state.step).toBe('evidence')

    hook.goRegistrationComplete()
    hook = renderUseRagMission({ askRagMission })

    expect(hook.state.step).toBe('registration-complete')

    hook.resetSelection()
    hook = renderUseRagMission({ askRagMission })

    expect(hook.state.step).toBe('card-select')
    expect(hook.state.selectedCard).toBeNull()
    expect((hook.state as RagMissionState).evidence).toBeNull()
  })
})
