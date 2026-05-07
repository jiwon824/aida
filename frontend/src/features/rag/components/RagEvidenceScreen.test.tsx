import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { MOCK_RAG_MISSION_RESPONSE } from '../data/mockRagMissionResponse'
import RagEvidenceScreen from './RagEvidenceScreen'

describe('RagEvidenceScreen', () => {
  it('renders the hidden evidence prompt with the answer bubble', () => {
    const html = renderToStaticMarkup(
      <RagEvidenceScreen
        answer={MOCK_RAG_MISSION_RESPONSE.answer}
        evidence={MOCK_RAG_MISSION_RESPONSE.evidence}
        showEvidence={false}
        onRevealEvidence={vi.fn()}
        onGoReward={vi.fn()}
        onResetSelection={vi.fn()}
      />,
    )

    expect(html).toContain(MOCK_RAG_MISSION_RESPONSE.answer)
    expect(html).toContain('AI가 어떤 자료를 보고 말했는지 확인해보자!')
    expect(html).toContain('근거 보기')
    expect(html).not.toContain('rag-evidence-field highlighted')
  })

  it('renders revealed evidence fields', () => {
    const html = renderToStaticMarkup(
      <RagEvidenceScreen
        answer={MOCK_RAG_MISSION_RESPONSE.answer}
        evidence={MOCK_RAG_MISSION_RESPONSE.evidence}
        showEvidence={true}
        onRevealEvidence={vi.fn()}
        onGoReward={vi.fn()}
        onResetSelection={vi.fn()}
      />,
    )

    expect(html).toContain(MOCK_RAG_MISSION_RESPONSE.evidence.title)
    for (const field of MOCK_RAG_MISSION_RESPONSE.evidence.fields) {
      expect(html).toContain(field.label)
      expect(html).toContain(field.value)
    }
    expect(html).toContain('rag-evidence-field highlighted')
    expect(html).toContain('저는 이 자료를 보고 답했어요.')
    expect(html).toContain('다음')
  })

  it('renders fallback when evidence is missing', () => {
    const html = renderToStaticMarkup(
      <RagEvidenceScreen
        answer="답변"
        evidence={null}
        showEvidence={false}
        onRevealEvidence={vi.fn()}
        onGoReward={vi.fn()}
        onResetSelection={vi.fn()}
      />,
    )

    expect(html).toContain('근거 자료가 없어')
    expect(html).toContain('자료를 다시 선택해줘.')
    expect(html).toContain('자료 다시 선택하기')
    expect(html).not.toContain('evidence-button')
  })
})
