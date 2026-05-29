import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MnistStoryExperience, { prepareMnistStoryCanvas } from './MnistStoryExperience'
import type { MnistSample } from '../types'

const CARD_SAVE_LABEL = '손글씨 숫자 카드 저장'
const AI_TRAIN_LABEL = 'AI 학습 시작'
const NEXT_LABEL = '다음'
const EXTRA_TEST_LABEL = '테스트 더 해보기'
const MISSION_LABEL = '미션'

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

    expect(html).toContain('mnist-story-experience collect-cards with-collection-reaction')
    expect(html).toContain('mnist-story-collection-reaction')
    expect(html).toContain('mnist-story-target')
    expect(html).toContain('mnist-story-digit-font-school-wing')
    expect(html).toContain('>0</strong>')
    expect(html).toContain('mnist-story-pad')
    expect(html).toContain('mnist-story-pad-example')
    expect(html).toContain('mnist-story-card-row')
    expect(html).toContain('손글씨 숫자 카드')
    expect(html).toContain('0장')
    expect(html).toContain(CARD_SAVE_LABEL)
    expect(html).not.toContain('mnist-story-mission')
    expect(html).not.toContain('여기에 크게 써요')
  })

  it('places collection character guidance in a dedicated layout column', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        collectionReactionSlot={<div className="test-collection-reaction">ì¹´ë“œë„¤!</div>}
      />,
    )

    expect(html).toContain('mnist-story-experience collect-cards with-collection-reaction')
    expect(html).toContain('mnist-story-collection-reaction')
    expect(html).toContain('test-collection-reaction')
  })

  it('keeps the collection layout stable even before a character reaction appears', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'collect-cards',
          targetDigit: 0,
          collectedCount: 0,
          requiredCount: 3,
          currentDigitIndex: 0,
          predictedDigit: null,
          testDigits: [3, 2, 7],
          testIndex: 0,
        }}
      />,
    )

    expect(html).toContain('with-collection-reaction')
    expect(html).toContain('<aside class="mnist-story-collection-reaction" aria-hidden="true"></aside>')
  })

  it('shows the submitted drawing pad and next action on a final test result step', () => {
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

    expect(html).toContain('mnist-story-experience test-result focused-test')
    expect(html).toContain('mnist-story-pad')
    expect(html).not.toContain('mnist-story-pad-example')
    expect(html).toContain(NEXT_LABEL)
    expect(html).toContain(EXTRA_TEST_LABEL)
    expect(html).not.toContain('mnist-story-verdict')
    expect(html).not.toContain('AI가 본 숫자')
    expect(html).not.toContain('mnist-story-mission')
    expect(html).not.toContain('3을 5로 헷갈렸어요')
    expect(html).not.toContain('숫자 카드 모으기')
  })

  it('hides the extra final test action when no more optional tests remain', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'test-result',
          targetDigit: 7,
          collectedCount: 3,
          requiredCount: 3,
          currentDigitIndex: 9,
          predictedDigit: 7,
          testDigits: [3, 2, 7],
          testIndex: 2,
        }}
      />,
    )

    expect(html).toContain(NEXT_LABEL)
    expect(html).not.toContain(EXTRA_TEST_LABEL)
  })

  it('renders final test drawing without an in-canvas coachmark', () => {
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
    expect(html).not.toContain('mnist-story-test-coachmark')
    expect(html).not.toContain('AI에게 손글씨 숫자를 보여주세요')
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

    expect(html).toContain('10장')
    expect(html).toContain(CARD_SAVE_LABEL)
    expect(html).toContain('mnist-story-card-row')
    expect(html).toContain('mnist-story-card-slot filled')
    expect(html).not.toContain(MISSION_LABEL)
    expect(html).not.toContain('3 손글씨 카드 만들기')
    expect(html).not.toContain('AI가 다시 배울 수 있게')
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

  it('shows the gray template digit on the final test draw step so the learner can trace it', () => {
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
    expect(html).toContain('mnist-story-pad')
    expect(html).toContain('mnist-story-pad-example')
  })

  it('can hide the gray template digit on final test draw steps for free writing', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        showFinalTestTemplateDigit={false}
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
    expect(html).toContain('mnist-story-pad')
    expect(html).not.toContain('mnist-story-pad-example')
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
    expect(html).toContain('11장')
    expect(html).not.toContain('mnist-story-pad-example')
  })

  it('renders a completed digit collection preview with all three slots filled and no pad example', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        initialState={{
          step: 'collect-cards',
          targetDigit: 3,
          collectedCount: 3,
          requiredCount: 3,
          currentDigitIndex: 3,
          predictedDigit: null,
          testDigits: [3, 2, 7],
          testIndex: 0,
        }}
      />,
    )

    expect(html).toContain('12장')
    expect(html.match(/mnist-story-card-slot filled/g)).toHaveLength(3)
    expect(html).not.toContain('mnist-story-pad-example')
  })

  it('shows total card collection progress gauge during collection', () => {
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

    expect(html).toContain('mnist-story-total-progress')
    expect(html).toContain('손글씨 숫자 카드')
    expect(html).toContain('10장')
    expect(html).toContain('mnist-story-star-meter')
    expect(html.match(/mnist-story-star-slot/g)).toHaveLength(3)
    expect(html.match(/mnist-story-star-slot filled/g)).toHaveLength(1)
  })

  it('does not render coaching message inside the guide panel — delegated to MnistStoryScenePanel', () => {
    const html = renderToStaticMarkup(<MnistStoryExperience />)
    expect(html).not.toContain('mnist-story-coaching')
  })

  it('shows no canvas hint or coaching on the third collection card', () => {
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
    expect(html).not.toContain('mnist-story-third-card-hint')
    expect(html).not.toContain('mnist-story-coaching')
    expect(html).toContain('mnist-story-pad')
    expect(html).not.toContain('mnist-story-pad-example')
  })

  it('keeps total progress gauge complete on the training-ready step', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        displayVariant="story"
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

    expect(html).toContain('mnist-story-total-progress')
    expect(html).toContain('mnist-story-experience ready-to-train story-display')
    expect(html).toContain('aria-valuenow="30"')
    expect(html).toContain('aria-valuemax="30"')
    expect(html).toContain('width:100%')
    expect(html).toContain('30장')
  })

  it('keeps total progress gauge complete on the final story collection preview', () => {
    const html = renderToStaticMarkup(
      <MnistStoryExperience
        displayVariant="story"
        initialState={{
          step: 'collect-cards',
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

    expect(html).toContain('mnist-story-experience collect-cards')
    expect(html).toContain('story-display')
    expect(html).toContain('aria-valuenow="30"')
    expect(html).toContain('aria-valuemax="30"')
    expect(html).toContain('width:100%')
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

    expect(html).toContain('mnist-story-augment-mega-stage')
    expect(html).toContain('mnist-story-experience augmenting')
    expect(html).toContain('mnist-story-augment-mega-card')
    expect(html).toContain('mnist-story-augment-original-card')
    expect(html).toContain('mnist-story-augment-original-label')
    expect(html).toContain('원본')
    expect(html).toContain('이 글씨로 새 카드를 더 만들어 볼게!')
    expect(html).toContain('빙글~ 돌리고,')
    expect(html).toContain('쭉쭉 늘리고,')
    expect(html).toContain('휙휙 비틀고!')
    expect(html).toContain('kind-spin')
    expect(html).toContain('kind-stretch')
    expect(html).toContain('kind-twist')
    expect(html).toContain('variant-3')
    expect(html).not.toContain('variant-4')
    expect(html).not.toContain('mnist-story-guide')
    expect(html).not.toContain('시작하기')
  })

  it('lets the augmentation screen paint before starting browser training work', () => {
    const source = readFileSync(
      resolve(__dirname, './MnistStoryExperience.tsx'),
      'utf8',
    )

    expect(source).toContain('function waitForNextPaint')
    expect(source).toMatch(
      /await waitForNextPaint\(\)[\s\S]*await onTrainSamplesRef\.current\?\.\(localCollectedSamplesRef\.current\)/,
    )
  })

  it('does not force a long fake loading delay after browser training completes', () => {
    const source = readFileSync(
      resolve(__dirname, './MnistStoryExperience.tsx'),
      'utf8',
    )

    expect(source).toContain('const MIN_TRAINING_VISUAL_DURATION_MS = 5000')
    expect(source).not.toContain('const MIN_TRAINING_VISUAL_DURATION_MS = 7000')
  })

  it('pauses slightly longer after collecting the final digit 9 card', () => {
    const source = readFileSync(
      resolve(__dirname, './MnistStoryExperience.tsx'),
      'utf8',
    )

    expect(source).toContain('const FINAL_COLLECTION_COMPLETION_PAUSE_MS = 1200')
    expect(source).toContain('getDigitCompletionFeedbackMs(state)')
    expect(source).toContain('state.currentDigitIndex === 9')
    expect(source).toContain('state.targetDigit === 9')
  })

  it('adds collection reward bursts without adding dot overlays', () => {
    const source = readFileSync(
      resolve(__dirname, './MnistStoryExperience.tsx'),
      'utf8',
    )
    const css = readFileSync(
      resolve(__dirname, './MnistStoryExperience.css'),
      'utf8',
    )

    expect(source).toContain('collectionRewardKey')
    expect(source).toContain('triggerCollectionReward')
    expect(source).toContain('starReward')
    expect(source).toContain('triggerStarReward')
    expect(source).toContain('is-collection-reward')
    expect(source).toContain('is-star-reward')
    expect(source).toContain('mnist-story-flying-star')
    expect(source).toContain('mnist-story-star-reward-character')
    expect(source).toContain('getPlayerCharacterAssets')
    expect(source).toContain('playerAssets.idlePortrait')
    expect(source).not.toContain('mnist-story-collection-sparkles')
    expect(source).not.toContain('sparkle')
    expect(source).not.toContain('mnist-story-collection-buddy')
    expect(css).toContain('.mnist-story-pad.is-collection-reward::after')
    expect(css).toContain('.mnist-story-star-meter')
    expect(css).toContain('.mnist-story-star-slot.filling::after')
    expect(css).toContain('@keyframes mnist-story-flying-star-collect')
    expect(css).toContain('@keyframes mnist-story-collection-scan')
    expect(css).not.toContain('@keyframes mnist-story-collection-spark')
    expect(css).not.toContain('mnist-story-collection-sparkles')
    expect(css).not.toContain('@keyframes mnist-story-collection-buddy-hop')
    expect(css).toContain('.mnist-story-card-slot.filled')
  })

  it('resets the story experience when a development preview initial state changes', () => {
    const source = readFileSync(
      resolve(__dirname, './MnistStoryExperience.tsx'),
      'utf8',
    )

    expect(source).toContain('if (!initialState) return')
    expect(source).toContain('setState(initialState)')
    expect(source).toContain('setLocalCollectedSamples(collectedSamples)')
    expect(source).toContain('setSubmittedDrawingUrl(null)')
  })

  it('scripts the model prediction for final test story beats only when enabled', () => {
    const source = readFileSync(
      resolve(__dirname, './MnistStoryExperience.tsx'),
      'utf8',
    )

    expect(source).toContain('scriptFinalTestPredictions = false')
    expect(source).toContain('scriptFinalTestPredictions')
    expect(source).toContain('? getMnistStoryExperienceScriptedPrediction(state, predictedDigit)')
    expect(source).toContain(': predictedDigit')
    expect(source).toContain('advanceMnistStoryExperienceState(state, { predictedDigit: resultDigit })')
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

    expect(html).not.toContain('mnist-story-train-ready')
    expect(html).not.toContain('와, 다 모았다!')
    expect(html).not.toContain('손글씨 숫자 카드 30장 완성!')
    expect(html).toContain(AI_TRAIN_LABEL)
    expect(html).not.toContain('mnist-story-augment-stage')
  })
})
