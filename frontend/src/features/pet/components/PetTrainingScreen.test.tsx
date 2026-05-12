import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import PetTrainingScreen, { getNextTrainingDisplayPercent, getTrainingProgressPercent } from './PetTrainingScreen'

describe('PetTrainingScreen', () => {
  it('keeps the waiting bar at 0% before the first epoch arrives', () => {
    const html = renderToStaticMarkup(
      <PetTrainingScreen
        round="round1"
        title="학습 중"
        description="대기 중"
        imageCount={20}
        progress={null}
      />,
    )

    expect(html).toContain('width:0%')
    expect(html).not.toContain('width:12%')
    expect(html).toContain('pet-bar-indeterminate')
  })

  it('renders the real epoch progress once training starts', () => {
    const html = renderToStaticMarkup(
      <PetTrainingScreen
        round="round1"
        title="학습 중"
        description="진행 중"
        imageCount={20}
        progress={{
          epoch: 1,
          totalEpochs: 20,
          accuracy: 0.5,
          loss: 0,
        }}
      />,
    )

    expect(html).toContain('width:5%')
    expect(html).toContain('유치원 AI가 사진을 1번째 다시 보며 특징을 배우고 있어요.')
  })

  it('never moves the displayed training progress backward during a mounted training screen', () => {
    expect(getNextTrainingDisplayPercent(45, null)).toBe(45)
    expect(getNextTrainingDisplayPercent(45, { epoch: 3, totalEpochs: 20, accuracy: 0.6, loss: 0 })).toBe(45)
    expect(getNextTrainingDisplayPercent(45, { epoch: 12, totalEpochs: 20, accuracy: 0.7, loss: 0 })).toBe(60)
  })

  it('clamps invalid or out-of-range training progress before rendering', () => {
    expect(getTrainingProgressPercent(null)).toBe(0)
    expect(getTrainingProgressPercent({ epoch: 1, totalEpochs: 0, accuracy: 0, loss: 0 })).toBe(0)
    expect(getTrainingProgressPercent({ epoch: -1, totalEpochs: 20, accuracy: 0, loss: 0 })).toBe(0)
    expect(getTrainingProgressPercent({ epoch: 25, totalEpochs: 20, accuracy: 0, loss: 0 })).toBe(100)
  })
})
