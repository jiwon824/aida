import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const appCss = readFileSync('src/index.css', 'utf8')
const homeCss = readFileSync('src/features/home/pages/home.css', 'utf8')
const navBarSource = readFileSync('src/components/NavBar.tsx', 'utf8')

function cssBlock(css: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('navbar visual contract', () => {
  it('labels the exit action as logout', () => {
    expect(navBarSource).toContain('로그아웃')
    expect(navBarSource).not.toContain('마을 나가기')
  })

  it('keeps the user label and a standalone reddish logout button always visible', () => {
    const userBlock = cssBlock(appCss, '.app-navbar-user')
    const logoutBlock = cssBlock(appCss, '.app-navbar-logout')
    const homeUserBlock = cssBlock(homeCss, '#root:has(.select-layout) .app-navbar-user')

    expect(userBlock).toContain('border: 3px solid #5b3b1e')
    expect(userBlock).toContain('border-radius: 8px')
    expect(userBlock).toContain('background: #ffd86b')
    expect(userBlock).not.toContain('background-image')
    expect(logoutBlock).toContain('color: #b32a25')
    expect(logoutBlock).toContain('background: #ffe1dc')
    expect(logoutBlock).toContain('border: 3px solid #b32a25')
    expect(logoutBlock).not.toContain('background-image')
    expect(homeUserBlock).toContain('border: 3px solid #5b3b1e')
    expect(homeUserBlock).toContain('background: #ffd86b')
    expect(navBarSource).not.toContain('isUserMenuOpen')
  })
})
