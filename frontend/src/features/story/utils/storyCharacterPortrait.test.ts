import { describe, expect, it } from 'vitest'

import { resolveStoryCharacterPortrait } from './storyCharacterPortrait'

describe('resolveStoryCharacterPortrait', () => {
  it('prefers portraitKey when a mapped key is provided', () => {
    expect(resolveStoryCharacterPortrait({ portraitKey: 'aiIdle', characterName: '사용 안 함' })).toContain('ai-idle')
  })

  it('falls back to the character name when portraitKey is unknown', () => {
    expect(resolveStoryCharacterPortrait({ portraitKey: 'missing-key', characterName: '아이' })).toContain('ai-idle')
  })

  it('returns sprite portraits for story characters with assets', () => {
    expect(resolveStoryCharacterPortrait({ characterName: '아이' })).toContain('ai-idle')
    expect(resolveStoryCharacterPortrait({ characterName: '카피' })).toContain('cappy-idle')
  })

  it('uses the selected player character portrait instead of the temporary player asset', () => {
    const portrait = resolveStoryCharacterPortrait({ characterName: '\uD50C\uB808\uC774\uC5B4' })
    const player2Portrait = resolveStoryCharacterPortrait({
      characterName: '\uD50C\uB808\uC774\uC5B4',
      selectedCharacterId: 2,
    })

    expect(portrait).toContain('characters/player/player_idle_1')
    expect(player2Portrait).toContain('characters/player2/player_idle_1')
    expect(portrait).not.toContain('temp_user')
  })

  it('keeps unknown or narration-only speakers on the text fallback', () => {
    expect(resolveStoryCharacterPortrait({ characterName: '내레이션' })).toBeUndefined()
    expect(resolveStoryCharacterPortrait({ characterName: '처음 보는 주민' })).toBeUndefined()
  })
})
