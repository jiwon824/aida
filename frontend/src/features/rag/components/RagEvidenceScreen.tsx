import residentIconSrc from '@/assets/images/story/rag/rag-2/a-icon.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import { getPlayerCharacterAssets } from '@/features/story/utils/playerCharacterAssets'

import type { RagEvidence } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagMissionFrame from './RagMissionFrame'

type RagEvidenceScreenProps = {
  answer: string
  evidence: RagEvidence | null
  showEvidence: boolean
  selectedCharacterId?: number | null
  onRevealEvidence: () => void
  onGoReward: () => void
  onResetSelection: () => void
}

export default function RagEvidenceScreen({
  answer,
  evidence,
  showEvidence,
  selectedCharacterId = null,
  onRevealEvidence,
  onGoReward,
  onResetSelection,
}: RagEvidenceScreenProps) {
  const { playSFX } = useSFX()
  const playerAssets = getPlayerCharacterAssets(selectedCharacterId)
  const residentProfileImageSrc = selectedCharacterId === 2 ? playerAssets.idlePortrait : residentIconSrc
  const residentProfileClassName = [
    'rag-book-profile',
    selectedCharacterId === 2 ? 'rag-player2-card-image' : '',
  ].filter(Boolean).join(' ')
  const revealEvidence = () => {
    playSFX('paper_attach', false, 0.65)
    onRevealEvidence()
  }
  const continueToReward = () => {
    playSFX('click', false, 0.5)
    onGoReward()
  }
  const resetSelection = () => {
    playSFX('click', false, 0.5)
    onResetSelection()
  }

  if (!evidence) {
    return (
      <RagMissionFrame
        title="근거 보기"
        progressLabel="4 / 7"
        dialogue={(
          <RagCharacterDialoguePanel
            speaker="ai"
            action={(
              <button type="button" className="rag-action-button" onClick={resetSelection}>
                자료 다시 선택하기
              </button>
            )}
          >
            <p>자료를 다시 선택해줘.</p>
          </RagCharacterDialoguePanel>
        )}
      >
        <section className="rag-evidence-panel empty">
          <strong>근거 자료가 없어요</strong>
          <p>답변에 연결할 근거를 찾지 못했어요.</p>
        </section>
      </RagMissionFrame>
    )
  }

  return (
    <RagMissionFrame
      title="근거 보기"
      progressLabel="4 / 7"
      dialogue={(
        <RagCharacterDialoguePanel
          speaker={showEvidence ? 'ai' : 'hoho'}
          action={(
            <button
              type="button"
              className={showEvidence ? 'rag-action-button' : 'rag-action-button evidence-button'}
              onClick={showEvidence ? continueToReward : revealEvidence}
            >
              {showEvidence ? '다음' : '근거 보기'}
            </button>
          )}
        >
          <p>
            {showEvidence
              ? '저는 이 정보를 찾아보고 답했어요!'
              : '어떤 자료를 봤는지 확인하면 더 믿을 수 있어요!'}
          </p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className={`rag-evidence-book ${showEvidence ? 'is-open' : ''}`}>
        <div className="rag-book-scan-card">
          <img className={residentProfileClassName} src={residentProfileImageSrc} alt="" aria-hidden="true" />
          <div className="rag-book-copy">
            <h2>{evidence.fields[0]?.value}</h2>
            <p>{answer}</p>
            {showEvidence ? (
              <dl className="rag-evidence-rows">
                {evidence.fields.map((field) => (
                  <div className={field.highlighted ? 'highlighted' : ''} key={field.key}>
                    <dt>{field.label}</dt>
                    <dd>{field.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
          <span className="rag-book-stamp" aria-hidden="true" />
        </div>
      </section>
    </RagMissionFrame>
  )
}
