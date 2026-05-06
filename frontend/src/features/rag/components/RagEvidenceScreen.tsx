import { getRagCharacterImage } from '../data/ragCharacterImages'
import type { RagEvidence } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagEvidenceScreenProps = {
  answer: string
  evidence: RagEvidence | null
  onGoRegistrationComplete: () => void
  onResetSelection: () => void
}

export default function RagEvidenceScreen({
  answer,
  evidence,
  onGoRegistrationComplete,
  onResetSelection,
}: RagEvidenceScreenProps) {
  if (!evidence) {
    return (
      <RagMissionFrame
        title="근거 보기"
        progressLabel="5 / 6"
        scene={(
          <RagSceneLayer>
            <RagCharacterSlot
              name="ai"
              src={getRagCharacterImage('ai', 'idle')}
              position="center"
              size="lg"
            />
          </RagSceneLayer>
        )}
        dialogue={(
          <RagCharacterDialoguePanel
            speaker="ai"
            action={(
              <button type="button" className="rag-action-button" onClick={onResetSelection}>
                자료 다시 선택하기
              </button>
            )}
          >
            <p>자료를 다시 선택해줘.</p>
          </RagCharacterDialoguePanel>
        )}
      >
        <section className="rag-evidence-panel empty">
          <strong>근거 자료가 없어</strong>
          <p>답변에 연결할 근거를 찾지 못했어.</p>
        </section>
      </RagMissionFrame>
    )
  }

  return (
    <RagMissionFrame
      title="근거 보기"
      progressLabel="5 / 6"
      scene={(
        <RagSceneLayer>
          <RagCharacterSlot
            name="ai"
            src={getRagCharacterImage('ai', 'reading')}
            position="center"
            size="lg"
          />
          <RagCharacterSlot
            name="hoho"
            src={getRagCharacterImage('hoho', 'sitting')}
            position="left"
            size="md"
          />
        </RagSceneLayer>
      )}
      dialogue={(
        <RagCharacterDialoguePanel
          speaker="ai"
          action={(
            <button type="button" className="rag-action-button" onClick={onGoRegistrationComplete}>
              주민 등록하기
            </button>
          )}
        >
          <p>내 답변은 주민 카드의 표시된 정보에서 찾았어.</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className="rag-evidence-panel">
        <div className="rag-evidence-answer">
          <strong>AI 답변</strong>
          <p>{answer}</p>
        </div>
        <div className="rag-evidence-source">
          <strong>{evidence.title}</strong>
          <dl className="rag-evidence-fields">
            {evidence.fields.map((field) => (
              <div
                className={[
                  'rag-evidence-field',
                  field.highlighted ? 'highlighted' : '',
                ].filter(Boolean).join(' ')}
                key={field.key}
              >
                <dt>{field.label}</dt>
                <dd>{field.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </RagMissionFrame>
  )
}
