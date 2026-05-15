import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from './StoryCharacterDialogue'

describe('StoryCharacterDialogue', () => {
  it('renders the left character dialogue preset', () => {
    const html = renderToStaticMarkup(
      <StoryCharacterDialogueLeft characterName="아이">
        <p>왼쪽 대사</p>
      </StoryCharacterDialogueLeft>,
    )

    expect(html).toContain('story-character-dialogue left')
    expect(html).toContain('아이')
    expect(html).toContain('왼쪽 대사')
  })

  it('renders the right character dialogue preset', () => {
    const html = renderToStaticMarkup(
      <StoryCharacterDialogueRight characterName="나미">
        <p>오른쪽 대사</p>
      </StoryCharacterDialogueRight>,
    )

    expect(html).toContain('story-character-dialogue right')
    expect(html).toContain('나미')
    expect(html).toContain('오른쪽 대사')
  })

  it('renders an image portrait when a character image source is provided', () => {
    const html = renderToStaticMarkup(
      <StoryCharacterDialogueLeft characterName="카피" characterImageSrc="/assets/cappy-idle.png">
        <p>이미지 대사</p>
      </StoryCharacterDialogueLeft>,
    )

    expect(html).toContain('src="/assets/cappy-idle.png"')
    expect(html).not.toContain('<span>카</span>')
  })

  it('allows callers to adjust only the portrait vertical offset', () => {
    const html = renderToStaticMarkup(
      <StoryCharacterDialogueLeft
        characterName="cappy"
        characterImageSrc="/assets/cappy-idle.png"
        portraitBottomOffset="72px"
      >
        <p>image dialogue</p>
      </StoryCharacterDialogueLeft>,
    )

    expect(html).toContain('--story-character-portrait-bottom:72px')
  })

  it('forwards the fixed advance action to the dialogue panel', () => {
    const html = renderToStaticMarkup(
      <StoryCharacterDialogueLeft characterName="카피" advanceLabel="다음">
        <p>대사</p>
      </StoryCharacterDialogueLeft>,
    )

    expect(html).toContain('story-actions')
    expect(html).toContain('다음')
  })
  it('uses the stored player nickname for the character name label', () => {
    const html = renderToStaticMarkup(
      <StoryCharacterDialogueLeft characterName="플레이어">
        <p>플레이어가 도착했다.</p>
      </StoryCharacterDialogueLeft>,
    )

    expect(html).toContain('새 입주자')
    expect(html).toContain('플레이어가 도착했다.')
  })
})
