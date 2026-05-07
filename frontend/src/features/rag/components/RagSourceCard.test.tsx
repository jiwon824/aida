import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { getRagMissionCard } from '../data/ragMissionCards'
import RagSourceCard from './RagSourceCard'

describe('RagSourceCard', () => {
  it('renders a selectable card as a button', () => {
    const card = getRagMissionCard('resident')
    const html = renderToStaticMarkup(
      <RagSourceCard card={card} />,
    )

    expect(html).toContain('<button')
    expect(html).toContain('type="button"')
    expect(html).toContain('rag-source-card')
    expect(html).toContain('type-resident')
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain(card.title)
    expect(html).toContain(card.description)
    expect(html).toContain(card.details[0])
    expect(html).not.toContain('rag-source-card-helper')
  })

  it('marks selected state with class and aria-pressed', () => {
    const html = renderToStaticMarkup(
      <RagSourceCard card={getRagMissionCard('rumor')} selected />,
    )

    expect(html).toContain('selected')
    expect(html).toContain('aria-pressed="true"')
  })

  it('marks disabled state with native disabled attribute and class', () => {
    const html = renderToStaticMarkup(
      <RagSourceCard card={getRagMissionCard('empty')} disabled />,
    )

    expect(html).toContain('disabled=""')
    expect(html).toContain('disabled')
  })
})
