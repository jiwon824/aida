import tempUserSrc from '@/assets/sprites/characters/temp_user.webp'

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
        progressLabel="4 / 7"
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
      progressLabel="4 / 7"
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
              className={showEvidence ? 'rag-action-button' : 'rag-action-button evidence-button'}
              onClick={showEvidence ? onGoReward : onRevealEvidence}
            >
              {!showEvidence ? <span className="magnifier" aria-hidden="true" /> : null}
              {showEvidence ? '다음' : '근거 보기'}
            </button>
          )}
        >
          <p>
            {showEvidence
              ? '저는 이 자료를 보고 답했어요.'
              : 'AI가 어떤 자료를 보고 말했는지 확인해보자!'}
          </p>
        </RagCharacterDialoguePanel>
      )}
    >
      {showEvidence ? (
        <section className="rag-document-panel evidence-open">
          <h2>{evidence.title}</h2>
          <div className="rag-info-card-content">
            <img src={tempUserSrc} alt="" aria-hidden="true" />
            <dl className="rag-evidence-fields">
              {evidence.fields.map((field, index) => (
                <div
                  className={[
                    'rag-evidence-field',
                    field.highlighted ? 'highlighted' : '',
                  ].filter(Boolean).join(' ')}
                  key={field.key}
                  style={{ animationDelay: `${index * 0.16}s` }}
                >
                  <dt>{field.label}</dt>
                  <dd>{field.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : (
        <section className="rag-answer-bubble-panel">
          <div className="rag-large-bubble">
            <p>{answer}</p>
          </div>
        </section>
      )}
    </RagMissionFrame>
  )
}
