import { describe, expect, it } from 'vitest'

import {
  getMnistStoryScene,
  getMnistDiscoveryHandwritingPhase,
  isMnistDiscoveryHandwritingScene,
  isMnistMiniChoiceScene,
  isMnistStoryInteractionScene,
} from './mnistStory'

describe('MNIST discovery handwriting story mapping', () => {
  it('continues from S132 directly into the handwriting test scene', () => {
    expect(getMnistStoryScene('mnist-s132').nextSceneId).toBe('mnist-s135')
  })

  it('keeps S134 as dialogue-only before showing the handwriting pad on S135', () => {
    expect(getMnistDiscoveryHandwritingPhase('mnist-s134')).toBeNull()
    expect(isMnistDiscoveryHandwritingScene('mnist-s134')).toBe(false)
  })

  it('shows the handwriting test overlay on S135', () => {
    expect(getMnistDiscoveryHandwritingPhase('mnist-s135')).toBe('write-test')
    expect(isMnistDiscoveryHandwritingScene('mnist-s135')).toBe(true)
  })

  it('skips the old AI dialogue scene after the handwriting test result', () => {
    expect(getMnistStoryScene('mnist-s135').nextSceneId).toBe('mnist-s137')
  })

  it('routes the mini choice prompt into the interactive MNIST card choice scene', () => {
    expect(getMnistStoryScene('mnist-s148').nextSceneId).toBe('mnist-mini-choice')
    expect(getMnistStoryScene('mnist-mini-choice').nextSceneId).toBe('mnist-s160')
    expect(isMnistMiniChoiceScene('mnist-mini-choice')).toBe(true)
  })

  it('loops wrong mini choice explanations back until the correct card is chosen', () => {
    expect(getMnistStoryScene('mnist-wrong-visual-same').nextSceneId).toBe('mnist-s152')
    expect(getMnistStoryScene('mnist-s154').nextSceneId).toBe('mnist-mini-choice')
    expect(getMnistStoryScene('mnist-wrong-visual-pretty').nextSceneId).toBe('mnist-s156')
    expect(getMnistStoryScene('mnist-s159').nextSceneId).toBe('mnist-mini-choice')
  })

  it('starts the S160-S189 learning mini-game after the setup dialogue', () => {
    expect(getMnistStoryScene('mnist-s160').nextSceneId).toBe('mnist-s161')
    expect(getMnistStoryScene('mnist-s161').nextSceneId).toBe('mnist-s162')
    expect(getMnistStoryScene('mnist-s162').nextSceneId).toBe('mnist-s163')
    expect(getMnistStoryScene('mnist-s163').nextSceneId).toBe('mnist-interaction')
    expect(isMnistStoryInteractionScene('mnist-interaction')).toBe(true)
  })

  it('returns to the reward dialogue after the learning mini-game completes', () => {
    expect(getMnistStoryScene('mnist-interaction').nextSceneId).toBe('mnist-s190-thanks')
  })

  it('keeps the full reward and lesson dialogue after the learning mini-game', () => {
    expect(getMnistStoryScene('mnist-s190-thanks')).toMatchObject({
      speaker: '워니',
      body: '이제 편지가 엉뚱한 곳으로 갈 일이 줄어들겠어! 정말 고마워!',
      nextSceneId: 'mnist-s190-lesson-quantity',
    })
    expect(getMnistStoryScene('mnist-s190-lesson-quantity')).toMatchObject({
      speaker: '아이',
      body: '오늘 중요한 건 숫자를 그냥 많이 보여주는 게 아니야.',
      nextSceneId: 'mnist-s190-lesson-variety',
    })
    expect(getMnistStoryScene('mnist-s190-lesson-variety')).toMatchObject({
      speaker: '아이',
      body: '같은 숫자도 여러 모습으로 보여주면, 우체국 AI가 처음 보는 손글씨를 덜 헷갈릴 수 있어.',
      nextSceneId: 'mnist-s190-lesson-cause',
    })
    expect(getMnistStoryScene('mnist-s190-lesson-cause')).toMatchObject({
      speaker: '워니',
      body: '그러니까 AI가 틀리면, 왜 헷갈렸는지 먼저 살펴봐야 하는구나!',
      nextSceneId: 'mnist-s190-lesson-human-check',
    })
    expect(getMnistStoryScene('mnist-s190-lesson-human-check')).toMatchObject({
      speaker: '아이',
      body: '맞아. 그리고 중요한 주소는 사람이 한 번 더 확인해야 해.',
      nextSceneId: 'mnist-s190-next',
    })
    expect(getMnistStoryScene('mnist-s190-next')).toMatchObject({
      speaker: '아이',
      body: '이제 마을사무소만 남았네. 슬슬 가볼까?',
    })
  })
})
