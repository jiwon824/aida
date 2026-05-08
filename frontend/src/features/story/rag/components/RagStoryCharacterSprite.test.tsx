import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import RagStoryCharacterSprite from './RagStoryCharacterSprite'

describe('RagStoryCharacterSprite', () => {
  it('renders the hoho sprite with css variable placement and sprite markers', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'hoho',
          spriteKey: 'hoho_idle',
          animation: 'idle',
          x: '25%',
          y: '25%',
          width: '14%',
          zIndex: 3,
        }}
      />,
    )

    expect(html).toContain('rag-story-character-sprite')
    expect(html).toContain('data-character-id="hoho"')
    expect(html).toContain('data-sprite-key="hoho_idle"')
    expect(html).toContain('--rag-character-left:25%')
    expect(html).toContain('--rag-character-bottom:25%')
    expect(html).toContain('--rag-character-width:14%')
    expect(html).toContain('--rag-character-z-index:3')
    expect(html).toContain('rag-story-character-sprite--idle')
    expect(html).toContain('rag-story-character-sprite-viewport')
    expect(html).toContain('rag-story-character-sprite-frame')
    expect(html).toContain('data-frame-index="0"')
    expect(html).toContain('hoho_holding_book_idle_1.webp')
  })

  it('renders the cappy delivery idle sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'cappy',
          spriteKey: 'cappy_delivery_idle',
          animation: 'idle',
          x: '46%',
          y: '18%',
          width: '14%',
          zIndex: 3,
        }}
      />,
    )

    expect(html).toContain('data-character-id="cappy"')
    expect(html).toContain('data-sprite-key="cappy_delivery_idle"')
    expect(html).toContain('cappy_delivery_idle_1.webp')
  })

  it('renders the plain hoho idle sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'hoho',
          spriteKey: 'hoho_plain_idle',
          animation: 'idle',
          x: '25%',
          y: '25%',
          width: '14%',
          zIndex: 3,
        }}
      />,
    )

    expect(html).toContain('data-character-id="hoho"')
    expect(html).toContain('data-sprite-key="hoho_plain_idle"')
    expect(html).toContain('hoho-idle-1.webp')
  })

  it('renders the hoho startle sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'hoho',
          spriteKey: 'hoho_startle',
          animation: 'idle',
          x: '25%',
          y: '25%',
          width: '14%',
          zIndex: 3,
        }}
      />,
    )

    expect(html).toContain('data-character-id="hoho"')
    expect(html).toContain('data-sprite-key="hoho_startle"')
    expect(html).toContain('hoho_startle_1.webp')
  })

  it('renders the office AI idle sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'office-ai',
          spriteKey: 'community_center_bot_idle',
          animation: 'idle',
          x: '50%',
          y: '32%',
          width: '15%',
          zIndex: 3,
        }}
      />,
    )

    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_idle"')
    expect(html).toContain('community_center_bot_idle_1.webp')
  })

  it('renders the office AI holding-book sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'office-ai',
          spriteKey: 'community_center_bot_holding_book_idle',
          animation: 'idle',
          x: '50%',
          y: '32%',
          width: '15%',
          zIndex: 3,
        }}
      />,
    )

    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_holding_book_idle"')
    expect(html).toContain('community_center_bot_holding_book_idle_1.webp')
    expect(html).toContain('--rag-sprite-offset-x:-12%')
    expect(html).toContain('--rag-sprite-offset-y:0%')
  })

  it('renders the office AI failure sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'office-ai',
          spriteKey: 'community_center_bot_failure',
          animation: 'idle',
          x: '50%',
          y: '32%',
          width: '15%',
          zIndex: 3,
        }}
      />,
    )

    expect(html).toContain('data-character-id="office-ai"')
    expect(html).toContain('data-sprite-key="community_center_bot_failure"')
    expect(html).toContain('community_center_bot_failure_1.webp')
  })

  it('renders the animated guide AI sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'guide-ai',
          spriteKey: 'guide_ai_animated_idle',
          animation: 'idle',
          x: '60%',
          y: '30%',
          width: '10.8%',
          zIndex: 2,
        }}
      />,
    )

    expect(html).toContain('data-character-id="guide-ai"')
    expect(html).toContain('data-sprite-key="guide_ai_animated_idle"')
    expect(html).toContain('ai-idle-1.webp')
  })

  it('renders the animated player sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'player',
          spriteKey: 'player_animated_idle',
          animation: 'idle',
          x: '72%',
          y: '15%',
          width: '11.6%',
          zIndex: 2,
        }}
      />,
    )

    expect(html).toContain('data-character-id="player"')
    expect(html).toContain('data-sprite-key="player_animated_idle"')
    expect(html).toContain('player_idle_1.webp')
  })

  it('renders the static player sprite frame', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'player',
          spriteKey: 'player_idle',
          animation: 'idle',
          x: '72%',
          y: '15%',
          width: '11.6%',
          zIndex: 2,
        }}
      />,
    )

    expect(html).toContain('data-character-id="player"')
    expect(html).toContain('data-sprite-key="player_idle"')
    expect(html).toContain('temp_user.webp')
  })

  it('renders the cappy delivery run sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'cappy-transition',
          spriteKey: 'cappy_delivery_run',
          animation: 'idle',
          x: '10%',
          y: '-12%',
          width: '14%',
          zIndex: 4,
        }}
      />,
    )

    expect(html).toContain('data-character-id="cappy-transition"')
    expect(html).toContain('data-sprite-key="cappy_delivery_run"')
    expect(html).toContain('cappy_delivery_run_1.webp')
  })

  it('renders the cappy giving-letter sprite frames', () => {
    const html = renderToStaticMarkup(
      <RagStoryCharacterSprite
        character={{
          id: 'cappy',
          spriteKey: 'cappy_giving_a_letter',
          animation: 'idle',
          x: '46%',
          y: '18%',
          width: '14%',
          zIndex: 3,
        }}
      />,
    )

    expect(html).toContain('data-character-id="cappy"')
    expect(html).toContain('data-sprite-key="cappy_giving_a_letter"')
    expect(html).toContain('cappy_giving_a_letter_1.webp')
  })
})
