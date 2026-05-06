import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const appCss = readFileSync('src/index.css', 'utf8')
const homeCss = readFileSync('src/features/home/pages/home.css', 'utf8')

function cssBlock(css: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{(?<body>[^}]*)\\}`))

  return match?.groups?.body ?? ''
}

describe('navbar visual contract', () => {
  it('keeps the logout action styled as a menu item instead of a nested card', () => {
    const menuBlock = cssBlock(appCss, '.app-navbar-menu')
    const logoutBlock = cssBlock(appCss, '.app-navbar-logout')
    const homeMenuBlock = cssBlock(homeCss, '#root:has(.select-layout) .app-navbar-menu')
    const homeLogoutBlock = cssBlock(homeCss, '#root:has(.select-layout) .app-navbar-logout')

    expect(menuBlock).toContain('padding: 4px')
    expect(menuBlock).toContain('border-radius: 10px')
    expect(logoutBlock).toContain('background: transparent')
    expect(logoutBlock).toContain('color: #8f3a24')
    expect(logoutBlock).not.toContain('background-image')
    expect(homeMenuBlock).toContain('border-radius: 10px')
    expect(homeLogoutBlock).toContain('background: transparent')
    expect(homeLogoutBlock).not.toContain('background: #cf5d48')
  })
})
