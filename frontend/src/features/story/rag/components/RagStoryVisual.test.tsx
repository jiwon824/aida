import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { resolveRagStoryVisualCharacters } from '../data/ragCharacterLayouts'
import type { StoryScene } from '../../types'
import RagStoryVisual from './RagStoryVisual'

function renderVisual(scene: StoryScene) {
  return renderToStaticMarkup(<RagStoryVisual scene={scene} />)
}

describe('RagStoryVisual', () => {
  it('does not render the long rounded desk rectangle between characters', () => {
    const html = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).not.toContain('rag-story-desk')
    expect(html).toContain('community_center_bg_bigger.webp')
  })

  it('renders the office AI as a sprite without the rounded rectangle frame', () => {
    const html = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).toContain('rag-story-ai')
    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_idle"')
    expect(html).toContain('community_center_bot_idle_1.webp')
    expect(html).not.toContain('rag-story-ai-image')
    expect(html).not.toContain('community_center_bot_pixel_obj1.webp')
  })

  it('renders the default hoho sprite component for rag scenes', () => {
    const html = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(html).toContain('rag-story-hoho')
    expect(html).toContain('rag-story-character-sprite')
    expect(html).toContain('data-sprite-key="hoho_idle"')
    expect(html).not.toContain('rag-story-ledger')
  })

  it('does not render the question-mark bubble during the mid-story guess range', () => {
    const html = renderVisual({
      id: 'rag-s206',
      sourceId: 'S206',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'guess-range',
      speaker: 'office-ai',
      body: '',
      nextSceneId: 'rag-s207',
    })

    expect(html).not.toContain('rag-story-bubble')
  })

  it('switches hoho to the plain idle sprite during the office-ai welcome lines', () => {
    const html = renderVisual({
      id: 'rag-s196',
      sourceId: 'S196',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'office-ai-welcome',
      speaker: 'office-ai',
      body: '',
      nextSceneId: 'rag-s197',
    })

    expect(html).toContain('data-character-id="hoho"')
    expect(html).toContain('data-sprite-key="hoho_plain_idle"')
    expect(html).toContain('--rag-character-left:19.5%')
    expect(html).toContain('hoho-idle-1.webp')
    expect(html).not.toContain('data-sprite-key="hoho_idle"')
  })

  it('uses the hoho startle sprite throughout the S198 to S205 range', () => {
    for (const sourceId of ['S198', 'S199', 'S200', 'S201', 'S202', 'S203', 'S204', 'S205']) {
      const html = renderVisual({
        id: `rag-${sourceId.toLowerCase()}`,
        sourceId,
        chapter: 'Ch.03',
        kind: 'dialogue',
        title: 'hoho-startle',
        speaker: 'office-ai',
        body: '',
        nextSceneId: 'rag-next',
      })

      expect(html).toContain('data-character-id="hoho"')
      expect(html).toContain('data-sprite-key="hoho_startle"')
      expect(html).not.toContain('data-sprite-key="hoho_plain_idle"')
    }
  })

  it('renders the cappy delivery idle sprite from s212 onward', () => {
    const html = renderVisual({
      id: 'rag-s212',
      sourceId: 'S212',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'delivery',
      speaker: 'cappy',
      body: '',
      nextSceneId: 'rag-s213',
    })

    expect(html).toContain('rag-story-cappy')
    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-character-id="cappy"')
    expect(html).toContain('data-sprite-key="cappy_delivery_idle"')
    expect(html).toContain('cappy_delivery_idle_1.webp')
  })

  it('switches cappy to the giving-letter sprite only on S213', () => {
    const s213Html = renderVisual({
      id: 'rag-s213',
      sourceId: 'S213',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'delivery-handoff',
      speaker: 'cappy',
      body: '',
      nextSceneId: 'rag-s214',
    })

    expect(s213Html).toContain('data-character-id="cappy"')
    expect(s213Html).toContain('data-sprite-key="cappy_giving_a_letter"')
    expect(s213Html).toContain('cappy_giving_a_letter_1.webp')
    expect(s213Html).toContain('--rag-character-width:16.5%')
    expect(s213Html).not.toContain('data-sprite-key="cappy_delivery_idle"')

    const s214Html = renderVisual({
      id: 'rag-s214',
      sourceId: 'S214',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'after-handoff',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s215',
    })

    expect(s214Html).toContain('data-character-id="cappy"')
    expect(s214Html).toContain('data-sprite-key="cappy_delivery_idle"')
    expect(s214Html).not.toContain('data-sprite-key="cappy_giving_a_letter"')
  })

  it('renders the transition cappy overlay when the s210 to s212 transition is active on s211', () => {
    const html = renderToStaticMarkup(
      <RagStoryVisual
        scene={{
          id: 'rag-s211',
          sourceId: 'S211',
          chapter: 'Ch.03',
          kind: 'stage',
          title: 'delivery-transition',
          speaker: '',
          body: '',
          nextSceneId: 'rag-s212',
        }}
        cappyTransition={{
          active: true,
          transitionSceneId: 'rag-s211',
          targetSceneId: 'rag-s212',
        }}
      />,
    )

    expect(html).toContain('rag-story-cappy-transition-layer')
    expect(html).toContain('data-character-id="cappy-transition"')
    expect(html).toContain('data-sprite-key="cappy_delivery_run"')
    expect(html).toContain('cappy_delivery_run_1.webp')
  })

  it('switches the office AI to the holding-book sprite during the S197 to S205 range', () => {
    const html = renderVisual({
      id: 'rag-s198',
      sourceId: 'S198',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'book-reading',
      speaker: 'office-ai',
      body: '',
      nextSceneId: 'rag-s199',
    })

    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_holding_book_idle"')
    expect(html).toContain('community_center_bot_holding_book_idle_1.webp')
    expect(html).toContain('--rag-character-width:12.5%')
    expect(html).toContain('--rag-character-left:35%')
    expect(html).toContain('--rag-sprite-offset-x:-12%')
    expect(html).not.toContain('data-sprite-key="community_center_bot_idle"')
  })

  it('resolves responsive office-ai placement from TypeScript layout data instead of css overrides', () => {
    const scene: StoryScene = {
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    }

    const desktopOfficeAi = resolveRagStoryVisualCharacters(scene, 'desktop').find(
      (character) => character.id === 'office-ai',
    )
    const tabletOfficeAi = resolveRagStoryVisualCharacters(scene, 'tablet').find(
      (character) => character.id === 'office-ai',
    )
    const mobileOfficeAi = resolveRagStoryVisualCharacters(scene, 'mobile').find(
      (character) => character.id === 'office-ai',
    )

    expect(desktopOfficeAi).toMatchObject({ x: '35%', y: '32%', width: '10%' })
    expect(tabletOfficeAi).toMatchObject({ x: '63%', y: '32%', width: '10%' })
    expect(mobileOfficeAi).toMatchObject({ x: '73%', y: '32%', width: '10%' })
  })

  it('resolves responsive hoho placement from TypeScript layout data instead of css overrides', () => {
    const scene: StoryScene = {
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    }

    const desktopHoho = resolveRagStoryVisualCharacters(scene, 'desktop').find(
      (character) => character.id === 'hoho',
    )
    const tabletHoho = resolveRagStoryVisualCharacters(scene, 'tablet').find(
      (character) => character.id === 'hoho',
    )
    const mobileHoho = resolveRagStoryVisualCharacters(scene, 'mobile').find(
      (character) => character.id === 'hoho',
    )

    expect(desktopHoho).toMatchObject({ x: '20%', y: '17%', width: '13.5%' })
    expect(tabletHoho).toMatchObject({ x: '21%', y: '24%', width: '10.08%' })
    expect(mobileHoho).toMatchObject({ x: '21%', y: '24%', width: '11.34%' })
  })

  it('keeps the player near the guide-ai on tablet and mobile after the desktop move', () => {
    const scene: StoryScene = {
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    }

    const desktopPlayer = resolveRagStoryVisualCharacters(scene, 'desktop').find(
      (character) => character.id === 'player',
    )
    const tabletPlayer = resolveRagStoryVisualCharacters(scene, 'tablet').find(
      (character) => character.id === 'player',
    )
    const mobilePlayer = resolveRagStoryVisualCharacters(scene, 'mobile').find(
      (character) => character.id === 'player',
    )

    expect(desktopPlayer).toMatchObject({ x: '65%', y: '24%', width: '11.6%' })
    expect(tabletPlayer).toMatchObject({ x: '68%', y: '9%', width: '14%' })
    expect(mobilePlayer).toMatchObject({ x: '69%', y: '8%', width: '16%' })
  })

  it('keeps the office AI idle sprite outside the holding-book range', () => {
    const html = renderVisual({
      id: 'rag-s206',
      sourceId: 'S206',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'after-range',
      speaker: 'hoho',
      body: '',
      nextSceneId: 'rag-s207',
    })

    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_idle"')
    expect(html).not.toContain('community_center_bot_holding_book_idle_1.webp')
  })

  it('switches the office AI to the failure sprite starting at S207', () => {
    const html = renderVisual({
      id: 'rag-s207',
      sourceId: 'S207',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'failure-start',
      speaker: 'office-ai',
      body: '',
      nextSceneId: 'rag-s208',
    })

    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_failure"')
    expect(html).toContain('community_center_bot_failure_1.webp')
    expect(html).not.toContain('data-sprite-key="community_center_bot_holding_book_idle"')
  })

  it('keeps the office AI on the failure sprite through S218', () => {
    const html = renderVisual({
      id: 'rag-s218',
      sourceId: 'S218',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'failure-end',
      speaker: 'guide',
      body: '',
      nextSceneId: 'rag-s219',
    })

    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_failure"')
    expect(html).toContain('community_center_bot_failure_1.webp')
  })

  it('returns the office AI to the idle sprite after S218', () => {
    const html = renderVisual({
      id: 'rag-s219',
      sourceId: 'S219',
      chapter: 'Ch.03',
      kind: 'ui',
      title: 'after-failure',
      speaker: 'hoho',
      body: '',
      nextSceneId: 'rag-handoff',
    })

    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_idle"')
    expect(html).not.toContain('community_center_bot_failure_1.webp')
  })

  it('prioritizes the failure sprite over the holding-book sprite when ranges overlap', () => {
    const html = renderVisual({
      id: 'rag-s207',
      sourceId: 'S207',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'failure-over-book',
      speaker: 'office-ai',
      body: '',
      nextSceneId: 'rag-s208',
    })

    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_failure"')
    expect(html).not.toContain('data-sprite-key="community_center_bot_holding_book_idle"')
  })

  it('keeps hoho on the holding-book sprite after the startle range ends', () => {
    const html = renderVisual({
      id: 'rag-s206',
      sourceId: 'S206',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'after-startle',
      speaker: 'player',
      body: '',
      nextSceneId: 'rag-s207',
    })

    expect(html).toContain('data-character-id="hoho"')
    expect(html).toContain('data-sprite-key="hoho_idle"')
    expect(html).toContain('hoho_holding_book_idle_1.webp')
    expect(html).not.toContain('data-sprite-key="hoho_plain_idle"')
  })

  it('does not use the hoho startle sprite outside the S198 to S205 range', () => {
    const beforeRangeHtml = renderVisual({
      id: 'rag-s197',
      sourceId: 'S197',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'before-startle',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s198',
    })

    expect(beforeRangeHtml).toContain('data-character-id="hoho"')
    expect(beforeRangeHtml).toContain('data-sprite-key="hoho_plain_idle"')
    expect(beforeRangeHtml).not.toContain('data-sprite-key="hoho_startle"')

    const afterRangeHtml = renderVisual({
      id: 'rag-s206',
      sourceId: 'S206',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'after-startle',
      speaker: 'player',
      body: '',
      nextSceneId: 'rag-s207',
    })

    expect(afterRangeHtml).toContain('data-character-id="hoho"')
    expect(afterRangeHtml).toContain('data-sprite-key="hoho_idle"')
    expect(afterRangeHtml).not.toContain('data-sprite-key="hoho_startle"')
  })

  it('does not render the cappy sprite outside delivery, handoff, and ending phases', () => {
    const html = renderVisual({
      id: 'rag-s210',
      sourceId: 'S210',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'pre-delivery',
      speaker: 'cappy',
      body: '',
      nextSceneId: 'rag-s211',
    })

    expect(html).not.toContain('data-character-id="cappy"')
    expect(html).not.toContain('data-sprite-key="cappy_delivery_idle"')
  })

  it('animates the player through S219 while preserving the existing office layout', () => {
    const introHtml = renderVisual({
      id: 'rag-s191',
      sourceId: 'S191',
      chapter: 'Ch.03',
      kind: 'stage',
      title: 'intro',
      speaker: '',
      body: '',
      nextSceneId: 'rag-s192',
    })

    expect(introHtml).toContain('data-character-id="guide-ai"')
    expect(introHtml).toContain('data-character-id="player"')
    expect(introHtml).toContain('data-sprite-key="guide_ai_animated_idle"')
    expect(introHtml).toContain('data-sprite-key="player_animated_idle"')
    expect(introHtml).toContain('ai-idle-1.webp')
    expect(introHtml).toContain('player_idle_1.webp')
    expect(introHtml).not.toContain('data-sprite-key="guide_ai_idle"')
    expect(introHtml).not.toContain('data-sprite-key="player_idle"')

    const s192Html = renderVisual({
      id: 'rag-s192',
      sourceId: 'S192',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'guide-animation-start',
      speaker: 'guide',
      body: '',
      nextSceneId: 'rag-s193',
    })

    expect(s192Html).toContain('data-character-id="guide-ai"')
    expect(s192Html).toContain('data-character-id="player"')
    expect(s192Html).toContain('data-sprite-key="guide_ai_animated_idle"')
    expect(s192Html).toContain('data-sprite-key="player_animated_idle"')
    expect(s192Html).not.toContain('data-sprite-key="guide_ai_idle"')
    expect(s192Html).not.toContain('data-sprite-key="player_idle"')

    const s218Html = renderVisual({
      id: 'rag-s218',
      sourceId: 'S218',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: 'still-visible',
      speaker: 'guide',
      body: '',
      nextSceneId: 'rag-s219',
    })

    expect(s218Html).toContain('data-character-id="guide-ai"')
    expect(s218Html).toContain('data-character-id="player"')
    expect(s218Html).toContain('data-sprite-key="guide_ai_animated_idle"')
    expect(s218Html).toContain('data-sprite-key="player_animated_idle"')
    expect(s218Html).not.toContain('data-sprite-key="player_idle"')

    const s219Scene: StoryScene = {
      id: 'rag-s219',
      sourceId: 'S219',
      chapter: 'Ch.03',
      kind: 'ui',
      title: 'hidden-after-range',
      speaker: 'hoho',
      body: '',
      nextSceneId: 'rag-handoff',
    }
    const s219Html = renderVisual(s219Scene)

    expect(s219Html).toContain('data-character-id="guide-ai"')
    expect(s219Html).toContain('data-character-id="player"')
    expect(s219Html).toContain('data-sprite-key="guide_ai_animated_idle"')
    expect(s219Html).toContain('data-sprite-key="player_animated_idle"')
    expect(s219Html).toContain('--rag-character-left:60%')
    expect(s219Html).toContain('--rag-character-bottom:30%')
    expect(s219Html).toContain('--rag-character-left:65%')
    expect(s219Html).toContain('--rag-character-bottom:24%')

    const handoffScene: StoryScene = {
      id: 'rag-handoff',
      chapter: 'Ch.03',
      kind: 'ui',
      title: 'handoff',
      speaker: '',
      body: '',
    }
    const handoffHtml = renderVisual(handoffScene)

    expect(handoffHtml).toContain('rag-story-card-row')
    expect(handoffHtml).toContain('data-character-id="guide-ai"')
    expect(handoffHtml).toContain('data-character-id="player"')
    expect(handoffHtml).toContain('data-sprite-key="guide_ai_animated_idle"')
    expect(handoffHtml).toContain('data-sprite-key="player_idle"')
    expect(handoffHtml).not.toContain('data-sprite-key="player_animated_idle"')
    expect(handoffHtml).toContain('--rag-character-left:60%')
    expect(handoffHtml).toContain('--rag-character-bottom:30%')
    expect(handoffHtml).toContain('--rag-character-left:65%')
    expect(handoffHtml).toContain('--rag-character-bottom:24%')
  })

  it('keeps non-character rag object layout rules alongside sprite styles', () => {
    const cssPath = resolve(__dirname, '../story-rag.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('@media (max-width: 1024px)')
    expect(css).toContain('.rag-story-cappy')
    expect(css).toContain('transform:')
    expect(css).not.toContain('.rag-story-desk')
    expect(css).not.toContain('.rag-story-ai-image')
  })

  it('keeps sprite layout and animation rules in rag story css', () => {
    const cssPath = resolve(__dirname, '../story-rag.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('.rag-story-character-sprite')
    expect(css).toContain('left: var(--rag-character-left)')
    expect(css).toContain('bottom: var(--rag-character-bottom)')
    expect(css).toContain('.rag-story-character-sprite-viewport')
    expect(css).toContain('overflow: hidden')
    expect(css).toContain('.rag-story-character-sprite-frame')
    expect(css).toContain('object-fit: contain')
    expect(css).toContain('transform: translate(var(--rag-sprite-offset-x), var(--rag-sprite-offset-y))')
  })

  it('keeps the rag visual layer below the shared dialogue panel', () => {
    const cssPath = resolve(__dirname, '../story-rag.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).toContain('.rag-story-visual')
    expect(css).toContain('z-index: 0')
    expect(css).toContain('isolation: isolate')
  })

  it('does not hardcode office-ai width in rag story css so component width changes apply', () => {
    const cssPath = resolve(__dirname, '../story-rag.css')
    const css = readFileSync(cssPath, 'utf8')

    expect(css).not.toContain('--rag-character-width: 10.2% !important;')
    expect(css).not.toContain('--rag-character-width: 11.8% !important;')
    expect(css).not.toContain('--rag-character-width: 13% !important;')
    expect(css).not.toContain('--rag-character-left: 63% !important;')
    expect(css).not.toContain('--rag-character-left: 73% !important;')
  })
})
