import { describe, expect, it } from 'vitest'

import { getRagFeedbackMessage, RAG_FEEDBACK_MESSAGES } from './ragFeedbackMessages'

describe('ragFeedbackMessages', () => {
  it('defines feedback messages for non-resident card choices', () => {
    expect(Object.keys(RAG_FEEDBACK_MESSAGES)).toEqual(['rumor', 'empty'])
  })

  it('returns the rumor feedback message', () => {
    const message = getRagFeedbackMessage('rumor')

    expect(message.title).toContain('근거')
    expect(message.description).toContain('틀린 답')
  })

  it('returns the empty-card feedback message', () => {
    const message = getRagFeedbackMessage('empty')

    expect(message.title).toContain('비어')
    expect(message.description).toContain('정보')
  })
})
