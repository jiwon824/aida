import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const loginSource = readFileSync('src/features/auth/pages/LoginPage.tsx', 'utf8')
const appCss = readFileSync('src/index.css', 'utf8')
const pixelCss = readFileSync('src/styles/pixel-ui.css', 'utf8')

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function cssBlock(selector: string, css = appCss) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = appCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('login visual contract', () => {
  it('shows Ai as a story guide beside the login form', () => {
    expect(loginSource).toContain('ai-idle-1.padded.webp')
    expect(loginSource).toContain('login-ai-character')
    expect(loginSource).toContain('아이다 마을로 가자!')
    expect(loginSource).toContain('AI 학습 여정을 다시 이어서 시작하자.')
    expect(loginSource).not.toContain('login-copy')
    expect(loginSource).not.toContain('이어하기')
    expect(loginSource).not.toContain('AI 학습 여정을 다시 시작해요.')
    expect(loginSource).toContain('to="/story/onboarding"')
    expect(loginSource).not.toContain('to="/signup"')
  })

  it('uses onboarding-like controls for the login form', () => {
    const layoutBlock = cssBlock('.login-layout')
    const guideBlock = cssBlock('.login-left')
    const formBlock = cssBlock('.login-right')
    const inputBlock = cssBlock('.login-right .pixel-input')
    const submitBlock = cssBlock('.login-submit')
    const signupLinkBlock = cssBlock('.login-right .btn-cancel')

    expect(loginSource).toContain('modal-9slice login-layout')
    expect(pixelCss).toContain('.modal-9slice')
    expect(pixelCss).toContain('border-image:')
    expect(layoutBlock).not.toContain('border: 4px solid #5b3b1e')
    expect(layoutBlock).not.toContain('radial-gradient')
    expect(guideBlock).toContain('border-right: 4px dashed #d6b56f')
    expect(formBlock).not.toContain('border: 4px solid #5b3b1e')
    expect(formBlock).not.toContain('background: rgba(255, 250, 239, 0.96)')
    expect(formBlock).not.toContain('box-shadow:')
    expect(inputBlock).toContain('border: 4px solid #5b3b1e')
    expect(inputBlock).toContain('border-radius: 8px')
    expect(submitBlock).toContain('background: #ffb84d')
    expect(submitBlock).toContain('box-shadow: 0 5px 0 #8b5a24')
    expect(signupLinkBlock).toContain('border: 3px solid #5b3b1e')
    expect(signupLinkBlock).toContain('background: #fffdf6')
    expect(loginSource).not.toContain('login-dev-action')
    expect(loginSource).not.toContain('개발용 임시 로그인')
    expect(appCss).not.toContain('.login-dev-action')
  })
})
