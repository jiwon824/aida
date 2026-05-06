import { getRagCharacterImage } from '../data/ragCharacterImages'
import type { RagEvidence } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagEvidenceScreenProps = {
  answer: string
  evidence: RagEvidence | null
  showEvidence: boolean
  onRevealEvidence: () => void
  onGoReward: () => void
  onResetSelection: () => void
}

export default function RagEvidenceScreen({
  answer,
  evidence,
  showEvidence,
  onRevealEvidence,
  onGoReward,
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
          speaker={showEvidence ? 'ai' : 'hoho'}
          action={(
            <button
              type="button"
              className="rag-action-button"
              onClick={showEvidence ? onGoReward : onRevealEvidence}
            >
              {showEvidence ? '다음' : '이 답변의 근거 보기'}
            </button>
          )}
        >
          <p>
            {showEvidence
              ? '내 답변은 주민 카드의 표시된 정보에서 찾았어.'
              : 'AI가 어떤 자료를 보고 정확하게 말했는지 확인해보자.'}
          </p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className="rag-evidence-panel">
        <div className="rag-evidence-answer">
          <strong>AI 답변</strong>
          <p>{answer}</p>
        </div>
        {showEvidence ? (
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
        ) : (
          <div className="rag-evidence-reveal">
            <strong>근거 자료가 아직 가려져 있어</strong>
            <p>버튼을 누르면 AI가 참고한 주민 카드 항목을 확인할 수 있어.</p>
          </div>
        )}
      </section>
    </RagMissionFrame>
  )
}
