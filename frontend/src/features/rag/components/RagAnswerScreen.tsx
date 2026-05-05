import { getRagCharacterImage } from '../data/ragCharacterImages'
import type { RagAnswerStatus } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagAnswerScreenProps = {
  answerStatus: RagAnswerStatus
  answer: string
  errorMessage: string
  onRetryAsk: () => Promise<void>
  onGoEvidence: () => void
  onResetSelection: () => void
}

export default function RagAnswerScreen({
  answerStatus,
  answer,
  errorMessage,
  onRetryAsk,
  onGoEvidence,
  onResetSelection,
}: RagAnswerScreenProps) {
  const isSuccess = answerStatus === 'success'
  const statusText = getAnswerStatusText(answerStatus, answer, errorMessage)

  return (
    <RagMissionFrame
      title="AI 답변 확인"
      progressLabel="4 / 6"
      scene={(
        <RagSceneLayer>
          <RagCharacterSlot
            name="ai"
            src={getRagCharacterImage('ai', isSuccess ? 'reading' : 'idle')}
            position="center"
            size="lg"
          />
          <RagCharacterSlot
            name="cappy"
            src={getRagCharacterImage('cappy', 'sitting')}
            position="right"
            size="md"
          />
        </RagSceneLayer>
      )}
      dialogue={(
        <RagCharacterDialoguePanel speaker="ai" action={renderAnswerAction()}>
          <p>{statusText}</p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className={`rag-answer-panel status-${answerStatus}`} aria-live="polite">
        <strong>{getAnswerTitle(answerStatus)}</strong>
        <p>{statusText}</p>
      </section>
    </RagMissionFrame>
  )

  function renderAnswerAction() {
    if (answerStatus === 'success') {
      return (
        <button type="button" className="rag-action-button" onClick={onGoEvidence}>
          근거 보기
        </button>
      )
    }

    if (answerStatus === 'error') {
      return (
        <div className="rag-action-row">
          <button type="button" className="rag-action-button secondary" onClick={onResetSelection}>
            자료 다시 선택하기
          </button>
          <button type="button" className="rag-action-button" onClick={() => void onRetryAsk()}>
            다시 시도하기
          </button>
        </div>
      )
    }

    return null
  }
}

function getAnswerTitle(answerStatus: RagAnswerStatus): string {
  switch (answerStatus) {
    case 'loading':
      return '답변을 찾는 중'
    case 'success':
      return '답변을 찾았어'
    case 'error':
      return '답변을 불러오지 못했어'
    case 'idle':
      return '답변 준비 중'
  }
}

function getAnswerStatusText(
  answerStatus: RagAnswerStatus,
  answer: string,
  errorMessage: string,
): string {
  switch (answerStatus) {
    case 'loading':
      return 'AI가 주민 카드에서 답을 찾고 있어.'
    case 'success':
      return answer
    case 'error':
      return errorMessage
    case 'idle':
      return '자료를 고르면 AI가 답을 준비할 수 있어.'
  }
}
