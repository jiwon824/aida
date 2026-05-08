import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MnistStoryExperience, { prepareMnistStoryCanvas } from './MnistStoryExperience'
import type { MnistSample } from '../types'

const CARD_SAVE_LABEL = '\uCE74\uB4DC \uC800\uC7A5\uD558\uAE30'
const AI_TRAIN_LABEL = 'AI \uD559\uC2B5 \uC2DC\uC791'
const AI_VERDICT_LABEL = 'AI\uAC00 \uBCF8 \uC22B\uC790'
const NEXT_LABEL = '\uB2E4\uC74C'
const MISSION_LABEL = '\uBBF8\uC158'

const sample: MnistSample = {
  imageData: new Float32Array(28 * 28),
  label: 3,
  sourceMode: 'tutorial',
  collectedAt: 1,
}

function createCanvasContextSpy() {
  const calls: string[] = []
  const context = {
    fillStyle: '',
    lineWidth: 0,
    lineCap: '',
    lineJoin: '',
    strokeStyle: '',
    fillRect: (...args: number[]) => {
      calls.push(`fillRect:${args.join(',')}`)
    },
  }

  return {
    calls,
    context,
    canvas: {
      getContext: (contextType: string) => (contextType === '2d' ? context : null),
    } as unknown as HTMLCanvasElement,
  }
}

describe('MnistStoryExperience', () => {
  it('prepares the story canvas with an opaque white background before drawing', () => {
    const { calls, context, canvas } = createCanvasContextSpy()

    prepareMnistStoryCanvas(canvas, 'test-draw')

    expect(context.fillStyle).toBe('#ffffff')
    expect(calls).toContain('fillRect:0,0,320,320')
    expect(context.strokeStyle).toBe('#111111')
    expect(context.lineWidth).toBe(22)
  })

  it('starts the collection step focused on the current digit writing area and action buttons', () => {
    const html = renderToStaticMarkup(<MnistStoryExperience />)

    expect(html).toContain('mnist-story-target')
    expect(html).toContain('mnist-story-digit-font-lxgw')
    expect(html).toContain('>0</strong>')
    expect(html).toContain('mnist-story-pad')
    expect(html).toContain('mnist-story-pad-example')
    expect(html).toContain('mnist-story-card-row')
    expect(html).toContain(`0 \uCE74\uB4DC 0/3`)
    expect(html).toContain(CARD_SAVE_LABEL)
    expect(html).not.toContain('mnist-story-mission')
    expect(html).not.toContain('\uC5EC\uAE30\uC5D0 \uD06C\uAC8C \uC368\uC694')
  })

  it('shows only the AI result and next action on a final test result step', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'test-result',
          targetDigit: 3,
          collectedCount: 3,
          requiredCount: 3,
          currentDigitIndex: 9,
          predictedDigit: 5,
          testDigits: [3, 2, 7],
          testIndex: 0,
        }}
      />,
    )

    expect(html).toContain(AI_VERDICT_LABEL)
    expect(html).toContain('mnist-story-experience test-result focused-test')
    expect(html).toContain('mnist-story-verdict-card')
    expect(html).toContain('<strong>5</strong>')
    expect(html).toContain(NEXT_LABEL)
    expect(html).not.toContain('mnist-story-mission')
    expect(html).not.toContain('3\uC744 5\uB85C \uD5F7\uAC08\uB838\uC5B4\uC694')
    expect(html).not.toContain('\uC22B\uC790 \uCE74\uB4DC \uBAA8\uC73C\uAE30')
  })

  it('renders final test drawing as a focused coachmark experience', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'test-draw',
          targetDigit: 3,
          collectedCount: 3,
          requiredCount: 3,
          currentDigitIndex: 9,
          predictedDigit: null,
          testDigits: [3, 2, 7],
          testIndex: 0,
        }}
      />,
    )

    expect(html).toContain('mnist-story-experience test-draw focused-test')
    expect(html).toContain('mnist-story-test-coachmark')
    expect(html).toContain('AI\uAC00 \uBCFC \uC22B\uC790\uB97C \uC368\uC8FC\uC138\uC694')
  })

  it('keeps the collection step focused on progress, card slots, and save action', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'collect-cards',
          targetDigit: 3,
          collectedCount: 1,
          requiredCount: 3,
          currentDigitIndex: 3,
          predictedDigit: null,
          testDigits: [3, 2, 7],
          testIndex: 0,
        }}
      />,
    )

    expect(html).toContain('3 \uCE74\uB4DC 1/3')
    expect(html).toContain(CARD_SAVE_LABEL)
    expect(html).toContain('mnist-story-card-row')
    expect(html).not.toContain(MISSION_LABEL)
    expect(html).not.toContain('3 \uC190\uAE00\uC528 \uCE74\uB4DC \uB9CC\uB4E4\uAE30')
    expect(html).not.toContain('AI\uAC00 \uB2E4\uC2DC \uBC30\uC6B8 \uC218 \uC788\uAC8C')
    expect(html).not.toContain(`3 ${CARD_SAVE_LABEL}`)
  })

  it('keeps the target digit label in one fixed font while the pad example can vary', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'collect-cards',
          targetDigit: 3,
          collectedCount: 1,
          requiredCount: 3,
          currentDigitIndex: 3,
          predictedDigit: null,
          testDigits: [3, 2, 7],
          testIndex: 0,
        }}
      />,
    )

    expect(html).toContain('<strong class="mnist-story-target-digit">3</strong>')
    expect(html).toContain('mnist-story-pad-example mnist-story-digit-font-ongleip')
    expect(html).not.toContain('mnist-story-target-digit mnist-story-digit-font-ongleip')
  })

  it('hides the example digit on the third collection card for each digit', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'collect-cards',
          targetDigit: 3,
          collectedCount: 2,
          requiredCount: 3,
          currentDigitIndex: 3,
          predictedDigit: null,
          testDigits: [3, 2, 7],
          testIndex: 0,
        }}
      />,
    )

    expect(html).toContain('mnist-story-pad')
    expect(html).toContain('3 \uCE74\uB4DC 2/3')
    expect(html).not.toContain('mnist-story-pad-example')
  })

  it('shows lively augmentation cards before the final tests', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'augmenting',
          targetDigit: 9,
          collectedCount: 3,
          requiredCount: 3,
          currentDigitIndex: 9,
          predictedDigit: null,
          testDigits: [3, 2, 7],
          testIndex: 0,
        }}
        collectedSamples={[sample, { ...sample, label: 8, collectedAt: 2 }]}
      />,
    )

    expect(html).toContain('mnist-story-augment-stage')
    expect(html).toContain('mnist-story-experience augmenting')
    expect(html).toContain('mnist-story-augment-card')
    expect(html).toContain('mnist-story-augment-note')
    expect(html).toContain('\uC190\uAE00\uC528\uB97C \uC5EC\uB7EC \uBAA8\uC591\uC73C\uB85C \uC5F0\uC2B5\uD558\uACE0 \uC788\uC5B4\uC694')
    expect(html).not.toContain('mnist-story-guide')
    expect(html).not.toContain('\uC2DC\uC791\uD558\uAE30')
  })

  it('asks the learner to start AI training after all cards are collected', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'ready-to-train',
          targetDigit: 9,
          collectedCount: 3,
          requiredCount: 3,
          currentDigitIndex: 9,
          predictedDigit: null,
          testDigits: [3, 2, 7],
          testIndex: 0,
        }}
      />,
    )

    expect(html).toContain('mnist-story-train-ready')
    expect(html).toContain('\uC22B\uC790 \uCE74\uB4DC\uAC00 \uB2E4 \uBAA8\uC600\uC5B4\uC694')
    expect(html).toContain(AI_TRAIN_LABEL)
    expect(html).not.toContain('mnist-story-augment-stage')
  })
})
