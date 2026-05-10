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

  it('keeps the user menu styled like a compact wood-framed control', () => {
    const userBlock = cssBlock(appCss, '.app-navbar-user')
    const menuBlock = cssBlock(appCss, '.app-navbar-menu')
    const logoutBlock = cssBlock(appCss, '.app-navbar-logout')
    const homeUserBlock = cssBlock(homeCss, '#root:has(.select-layout) .app-navbar-user')
    const homeMenuBlock = cssBlock(homeCss, '#root:has(.select-layout) .app-navbar-menu')
    const homeLogoutBlock = cssBlock(homeCss, '#root:has(.select-layout) .app-navbar-logout')

    expect(userBlock).toContain('border: 3px solid #5b3b1e')
    expect(userBlock).toContain('border-radius: 8px')
    expect(userBlock).toContain('background: #ffd86b')
    expect(userBlock).not.toContain('background-image')
    expect(menuBlock).toContain('padding: 4px')
    expect(menuBlock).toContain('border-radius: 8px')
    expect(logoutBlock).toContain('background: rgb(255 248 232 / 94%)')
    expect(logoutBlock).toContain('color: #2f2924')
    expect(logoutBlock).not.toContain('background-image')
    expect(homeUserBlock).toContain('border: 3px solid #5b3b1e')
    expect(homeUserBlock).toContain('background: #ffd86b')
    expect(homeMenuBlock).toContain('border-radius: 8px')
    expect(homeLogoutBlock).toContain('background: rgb(255 248 232 / 94%)')
    expect(homeLogoutBlock).not.toContain('background: #cf5d48')
  })
})
