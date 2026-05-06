import { getRagCharacterImage } from '../data/ragCharacterImages'
import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
import type { RagInputCard } from '@/api/rag'
import type { RagAnswerStatus, RagResidentProfile, RagScanPhase, RagSourceCardType } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagCardFeedbackScreenProps = {
  selectedCard: RagSourceCardType
  scanPhase: RagScanPhase
  residentProfile: RagResidentProfile
  candidateCards: RagInputCard[]
  answerStatus: RagAnswerStatus
  answer: string
  errorMessage: string
  dialogIndex: number
  onAdvanceDialog: () => void
  onGoEvidence: () => void
  onRetryAsk: () => Promise<void>
  onRetrySelection: () => void
}

type DialogueLine = {
  speaker: 'hoho' | 'ai' | 'office-ai'
  text: string
}

const FALLBACK_RUMOR_TEXT = '음... 소문 더미에는 키키가 올리브를 좋아한다고 적혀 있어요.'

export default function RagCardFeedbackScreen({
  selectedCard,
  scanPhase,
  residentProfile,
  candidateCards,
  answerStatus,
  answer,
  errorMessage,
  dialogIndex,
  onAdvanceDialog,
  onGoEvidence,
  onRetryAsk,
  onRetrySelection,
}: RagCardFeedbackScreenProps) {
  const dialogueSequence = getDialogueSequence({
    selectedCard,
    scanPhase,
    answer,
    answerStatus,
    errorMessage,
  })
  const currentDialog = dialogueSequence[Math.min(dialogIndex, dialogueSequence.length - 1)]
  const isLastDialog = dialogIndex >= dialogueSequence.length - 1

  return (
    <RagMissionFrame
      title="자료 확인"
      progressLabel="3 / 7"
      scene={(
        <RagSceneLayer>
          <RagCharacterSlot
            name="hoho"
            src={getRagCharacterImage('hoho', selectedCard === 'resident' ? 'sitting' : 'talking')}
            position="left"
            size="md"
          />
          <RagCharacterSlot
            name="ai"
            src={getRagCharacterImage('ai', scanPhase === 'done' ? 'reading' : 'idle')}
            position="center"
            size="lg"
          />
        </RagSceneLayer>
      )}
      dialogue={currentDialog && (
        <RagCharacterDialoguePanel
          speaker={currentDialog.speaker}
          action={isLastDialog ? renderAction() : null}
          advanceDisabled={isLastDialog}
          advanceLabel={isLastDialog ? undefined : '다음'}
          canAdvance={!isLastDialog}
          onAdvance={isLastDialog ? undefined : onAdvanceDialog}
        >
          <p>{currentDialog.text}</p>
        </RagCharacterDialoguePanel>
      )}
    >
      {renderFeedbackContent()}
    </RagMissionFrame>
  )

  function renderFeedbackContent() {
    if (scanPhase === 'searching-db') {
      return (
        <section className="rag-db-search-panel">
          <strong>마을 자료 데이터베이스 검색 중</strong>
          <div className="rag-db-card-list" aria-label="검색 중인 주민 카드 목록">
            {createDbPreviewCards(residentProfile, candidateCards).map((card, index) => (
              <article
                className={`rag-db-card ${card.target ? 'target' : ''}`}
                key={card.name}
                style={{ animationDelay: `${index * 0.25}s` }}
              >
                <span className="rag-db-card-icon" aria-hidden="true">?</span>
                <strong>{card.name}</strong>
                <p>{card.description}</p>
                <span className="rag-db-magnifier" aria-hidden="true" />
              </article>
            ))}
          </div>
        </section>
      )
    }

    return (
      <section className={`rag-scan-panel type-${selectedCard} phase-${scanPhase}`}>
        <strong>{scanPhase === 'scanning-card' ? '찾아낸 카드에서 답을 읽는 중' : '카드 확인 완료'}</strong>
        <article className="rag-scan-card">
          {scanPhase === 'scanning-card' ? <span className="rag-scan-line" aria-hidden="true" /> : null}
          <h2>{getCardTitle(selectedCard)}</h2>
          {renderScannedCardContent()}
        </article>
      </section>
    )
  }

  function renderScannedCardContent() {
    if (selectedCard === 'resident') {
      return (
        <dl className="rag-scan-fields">
          <div>
            <dt>검색된 대상</dt>
            <dd>{residentProfile.nickname}</dd>
          </div>
          <div className={scanPhase === 'done' ? 'highlighted' : ''}>
            <dt>좋아하는 색</dt>
            <dd>{residentProfile.favoriteColor}</dd>
          </div>
          <div className={scanPhase === 'done' ? 'highlighted' : ''}>
            <dt>좋아하는 음식</dt>
            <dd>{residentProfile.favoriteFood}</dd>
          </div>
          {scanPhase === 'done' && answer ? (
            <div className="rag-scan-answer">
              <dt>AI 답변</dt>
              <dd>{answer}</dd>
            </div>
          ) : null}
        </dl>
      )
    }

    if (selectedCard === 'rumor') {
      return (
        <p className={scanPhase === 'done' ? 'rag-scan-wrong-text highlighted' : 'rag-scan-wrong-text'}>
          {FALLBACK_RUMOR_TEXT}
        </p>
      )
    }

    return (
      <div className="rag-scan-empty-card">
        <strong>정보 없음</strong>
        <p>질문에 답할 자료가 없습니다.</p>
      </div>
    )
  }

  function renderAction() {
    if (scanPhase !== 'done') return null

    if (answerStatus === 'error') {
      return (
        <div className="rag-action-row">
          <button type="button" className="rag-action-button secondary" onClick={onRetrySelection}>
            자료 다시 선택하기
          </button>
          <button type="button" className="rag-action-button" onClick={() => void onRetryAsk()}>
            다시 시도하기
          </button>
        </div>
      )
    }

    if (selectedCard === 'resident' && answerStatus === 'success') {
      return (
        <button type="button" className="rag-action-button" onClick={onGoEvidence}>
          다음
        </button>
      )
    }

    return (
      <button type="button" className="rag-action-button" onClick={onRetrySelection}>
        다시 고르기
      </button>
    )
  }
}

function createDbPreviewCards(
  residentProfile: RagResidentProfile,
  candidateCards: RagInputCard[],
) {
  if (candidateCards.length > 0) {
    return candidateCards.map((card, index) => ({
      name: card.ownerName || card.title || `후보 카드 ${index + 1}`,
      description: card.rawText || card.title || '검색 후보',
      target: index === 0,
    }))
  }

  return [
    { name: '김코딩', description: '데이터 부족', target: false },
    { name: '박우주', description: '데이터 부족', target: false },
    { name: residentProfile.nickname, description: '일치하는 정보', target: true },
    { name: '이별빛', description: '데이터 부족', target: false },
  ]
}

function getCardTitle(selectedCard: RagSourceCardType): string {
  const card = RAG_MISSION_CARDS.find((item) => item.id === selectedCard)
  return card?.title ?? '자료 카드'
}

function getDialogueSequence({
  selectedCard,
  scanPhase,
  answer,
  answerStatus,
  errorMessage,
}: {
  selectedCard: RagSourceCardType
  scanPhase: RagScanPhase
  answer: string
  answerStatus: RagAnswerStatus
  errorMessage: string
}): DialogueLine[] {
  if (scanPhase === 'searching-db') {
    return [
      {
        speaker: 'office-ai',
        text: '수많은 마을 자료 중에서 알맞은 카드를 찾고 있어요...',
      },
    ]
  }

  if (scanPhase === 'scanning-card') {
    return [
      {
        speaker: 'office-ai',
        text: '카드를 찾았어요. 이제 질문에 대한 답을 읽고 있어요...',
      },
    ]
  }

  if (answerStatus === 'error') {
    return [
      {
        speaker: 'office-ai',
        text: errorMessage || 'RAG 답변을 불러오지 못했어요.',
      },
    ]
  }

  if (selectedCard === 'resident') {
    return [
      { speaker: 'office-ai', text: '이 카드에서 정답을 찾았어요!' },
      { speaker: 'office-ai', text: answer },
      {
        speaker: 'hoho',
        text: '수많은 정보 중에서 내 카드를 찾아내는 것, 이게 AI의 검색 능력이에요.',
      },
    ]
  }

  if (selectedCard === 'rumor') {
    return [
      {
        speaker: 'office-ai',
        text: FALLBACK_RUMOR_TEXT,
      },
      {
        speaker: 'ai',
        text: '확인되지 않은 자료를 참고하면 답도 틀릴 수 있어요.',
      },
      {
        speaker: 'hoho',
        text: '본인 확인에는 정확한 정보가 모여있는 주민 카드를 써야 해요.',
      },
    ]
  }

  return [
    {
      speaker: 'office-ai',
      text: '빈 카드 더미를 다 찾아봤지만, 정보가 없어서 정확히 모르겠어요.',
    },
    {
      speaker: 'ai',
      text: '자료에 없으면 모른다고 말하는 것도 중요한 정확함이에요.',
    },
    {
      speaker: 'hoho',
      text: '이제 진짜 정보가 적힌 카드를 넣어볼까요?',
    },
  ]
}
