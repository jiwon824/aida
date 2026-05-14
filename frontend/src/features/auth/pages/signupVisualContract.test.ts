import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const signupSource = readFileSync('src/features/auth/pages/SignupPage.tsx', 'utf8')
const appCss = readFileSync('src/index.css', 'utf8')
const pixelCss = readFileSync('src/styles/pixel-ui.css', 'utf8')

function cssBlock(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = appCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('signup visual contract', () => {
  it('welcomes new residents to Aida village with Ai', () => {
    expect(signupSource).toContain('ai-idle-1.padded.webp')
    expect(signupSource).toContain('signup-ai-character')
    expect(signupSource).toContain('아이다 마을에 온 걸 환영해!')
    expect(signupSource).toContain('마을 주민 등록을 시작하자.')
    expect(signupSource).toContain("useState<'form' | 'character'>('form')")
    expect(signupSource).toContain("signupStep === 'form'")
    expect(signupSource).toContain("signupStep === 'character'")
    expect(signupSource).toContain('캐릭터 선택')
    expect(signupSource).not.toContain('새로운 농장')
  })

  it('keeps the original modal frame and applies onboarding-like form controls', () => {
    const layoutBlock = cssBlock('.signup-layout')
    const guideBlock = cssBlock('.signup-left')
    const inputBlock = cssBlock('.signup-right .pixel-input')
    const submitBlock = cssBlock('.signup-submit')
    const backLinkBlock = cssBlock('.signup-right .btn-cancel')
    const characterPanelBlock = cssBlock('.signup-character-panel')
    const characterGridBlock = cssBlock('.signup-character-panel .profile-character-grid')
    const errorBlock = cssBlock('.login-error')
    const emptyErrorBlock = cssBlock('.login-error.is-empty')

    expect(signupSource).toContain('modal-9slice signup-layout')
    expect(pixelCss).toContain('.modal-9slice')
    expect(pixelCss).toContain('border-image:')
    expect(layoutBlock).toContain('height: min(620px, calc(100dvh - 96px))')
    expect(layoutBlock).not.toContain('border: 4px solid #5b3b1e')
    expect(guideBlock).toContain('border-right: 4px dashed #d6b56f')
    expect(inputBlock).toContain('border: 4px solid #5b3b1e')
    expect(inputBlock).toContain('border-radius: 8px')
    expect(submitBlock).toContain('background: #ffb84d')
    expect(submitBlock).toContain('box-shadow: 0 5px 0 #8b5a24')
    expect(backLinkBlock).toContain('border: 3px solid #5b3b1e')
    expect(backLinkBlock).toContain('background: #fffdf6')
    expect(characterPanelBlock).toContain('border: 0')
    expect(characterGridBlock).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')
    expect(errorBlock).toContain('min-height: 42px')
    expect(emptyErrorBlock).toContain('visibility: hidden')
    expect(signupSource).toContain("login-error ${error ? '' : 'is-empty'}")
  })
})
