import tempUserSrc from '@/assets/sprites/characters/temp_user.webp'
import type { RagInputCard } from '@/api/rag'
import rag5Book1Src from '@/assets/images/story/rag/rag-5/book_1.webp'
import rag5Book2Src from '@/assets/images/story/rag/rag-5/book_2.webp'
import rag5Book3Src from '@/assets/images/story/rag/rag-5/book_3.webp'
import rag5Book4Src from '@/assets/images/story/rag/rag-5/book_4.webp'
import rag5BotFindBookSrc from '@/assets/images/story/rag/rag-5/bot_find_book.webp'
import rag5TwinkleSrc from '@/assets/images/story/rag/rag-5/twinkle.webp'

import { getRagCharacterImage } from '../data/ragCharacterImages'
import { RAG_MISSION_CARDS } from '../data/ragMissionCards'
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

const RAG5_BOOK_IMAGES = [rag5Book1Src, rag5Book2Src, rag5Book3Src, rag5Book4Src]

const RUMOR_TEXT = '소문 카드에는 아이님이 당근케이크를 좋아한다고 적혀있어요...'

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
    answerStatus,
    errorMessage,
  })
  const currentDialog = dialogueSequence[Math.min(dialogIndex, dialogueSequence.length - 1)]
  const isLastDialog = dialogIndex >= dialogueSequence.length - 1

  return (
    <RagMissionFrame
      title="자료 확인"
      progressLabel="3 / 7"
      scene={scanPhase === 'searching-db' ? undefined : (
        <RagSceneLayer className={scanPhase === 'searching-db' ? 'rag-searching-scene' : undefined}>
          <RagCharacterSlot
            name="ai"
            src={getRagCharacterImage('ai', scanPhase === 'searching-db' ? 'idle' : 'reading')}
            position="center"
            size="lg"
          />
        </RagSceneLayer>
      )}
      dialogue={scanPhase !== 'searching-db' && currentDialog && (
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
      const previewCards = createDbPreviewCards(residentProfile, candidateCards)

      return (
        <section className="rag5-search-panel" aria-label={getSearchingTitle(selectedCard)}>
          <img className="rag5-search-bot" src={rag5BotFindBookSrc} alt="" aria-hidden="true" />
          <img className="rag5-twinkle left" src={rag5TwinkleSrc} alt="" aria-hidden="true" />
          <img className="rag5-twinkle right" src={rag5TwinkleSrc} alt="" aria-hidden="true" />
          <h2>
            답하기 전에,
            <br />
            <span>먼저 자료</span>를 찾아보고 있어요!
          </h2>
          <div className="rag5-search-divider" aria-hidden="true">
            <span />
            <i />
            <i />
            <i />
            <i />
            <span />
          </div>
          <div className="rag5-book-row" aria-label="AI가 확인 중인 주민 기록">
            {previewCards.map((card, index) => (
              <article
                className={`rag5-book-card ${card.target ? 'target' : ''}`}
                key={`${card.name}-${index}`}
              >
                <img src={RAG5_BOOK_IMAGES[index % RAG5_BOOK_IMAGES.length]} alt="" aria-hidden="true" />
                <strong>{card.target ? card.name : '주민 기록'}</strong>
              </article>
            ))}
          </div>
          <div className="rag5-search-note">
            알맞은 자료를 선택하면, AI가 <span>근거</span>를 바탕으로 답할 수 있어요!
          </div>
        </section>
      )
    }

    if (scanPhase === 'scanning-card') {
      return (
        <section className={`rag-document-panel type-${selectedCard}`}>
          <span className="rag-document-scan-line" aria-hidden="true" />
          <h2>{selectedCard === 'resident' ? '정보 카드' : getCardTitle(selectedCard)}</h2>
          {renderDocumentContent(false)}
        </section>
      )
    }

    if (selectedCard === 'resident' && answerStatus === 'success') {
      return (
        <section className="rag-answer-bubble-panel">
          {dialogIndex === 0 ? renderDocumentContent(true) : renderAnswerBubble()}
        </section>
      )
    }

    if (selectedCard === 'rumor') {
      return (
        <section className="rag-answer-bubble-panel rumor">
          <div className="rag-large-bubble">
            <span className="rag-question-mark" aria-hidden="true">?</span>
            <p>{RUMOR_TEXT}</p>
          </div>
        </section>
      )
    }

    return (
      <section className="rag-answer-bubble-panel empty">
        <div className="rag-large-bubble calm">
          <p>
            정보가 없어서
            <br />
            <span className="highlight-word">모르겠어요...</span>
          </p>
        </div>
      </section>
    )
  }

  function renderDocumentContent(isHighlighted: boolean) {
    if (selectedCard === 'resident') {
      return (
        <div className="rag-info-card-content">
          <img src={tempUserSrc} alt="" aria-hidden="true" />
          <div>
            <strong>{residentProfile.nickname}</strong>
            <p>
              저는 <mark className={isHighlighted ? 'active' : ''}>{residentProfile.favoriteColor}</mark>을 좋아하고,
              <br />
              <mark className={isHighlighted ? 'active' : ''}>{residentProfile.favoriteFood}</mark>을 즐겨 먹는답니다.
            </p>
          </div>
        </div>
      )
    }

    if (selectedCard === 'rumor') {
      return <p className="rag-rumor-card-text">{RUMOR_TEXT}</p>
    }

    return (
      <div className="rag-empty-card-preview">
        <span>정보 없음</span>
        <span />
        <span />
      </div>
    )
  }

  function renderAnswerBubble() {
    return (
      <div className="rag-large-bubble">
        <p>{answer || createResidentAnswer(residentProfile)}</p>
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
        <button type="button" className="rag-action-button evidence-button" onClick={onGoEvidence}>
          <span className="magnifier" aria-hidden="true" />
          근거 보기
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
    return candidateCards.slice(0, 4).map((card, index) => ({
      name: card.ownerName || card.title || `후보 ${index + 1}`,
      target: index === 0,
    }))
  }

  return [
    { name: '주민 1', target: false },
    { name: '주민 2', target: false },
    { name: residentProfile.nickname, target: true },
    { name: '주민 3', target: false },
  ]
}

function getCardTitle(selectedCard: RagSourceCardType): string {
  const card = RAG_MISSION_CARDS.find((item) => item.id === selectedCard)
  return card?.title ?? '자료 카드'
}

function getSearchingTitle(selectedCard: RagSourceCardType): string {
  if (selectedCard === 'resident') return '질문과 관련된 주민을 찾고 있어요!'
  if (selectedCard === 'rumor') return '소문 카드를 확인하고 있어요'
  return '빈 카드를 확인하고 있어요'
}

function createResidentAnswer(profile: RagResidentProfile): string {
  return `주민등록 책에서 찾았어요! 당신은 ${profile.nickname}님이시고, 좋아하는 색은 ${profile.favoriteColor}, 좋아하는 음식은 ${profile.favoriteFood}이군요!`
}

function getDialogueSequence({
  selectedCard,
  scanPhase,
  answerStatus,
  errorMessage,
}: {
  selectedCard: RagSourceCardType
  scanPhase: RagScanPhase
  answerStatus: RagAnswerStatus
  errorMessage: string
}): DialogueLine[] {
  if (scanPhase === 'searching-db') {
    return [{ speaker: 'office-ai', text: 'AI가 자료를 읽는 중이에요.' }]
  }

  if (scanPhase === 'scanning-card') {
    return [{ speaker: 'office-ai', text: '카드에서 질문에 대한 답을 찾고 있어요.' }]
  }

  if (answerStatus === 'error') {
    return [{ speaker: 'office-ai', text: errorMessage || 'RAG 답변을 불러오지 못했어요.' }]
  }

  if (selectedCard === 'resident') {
    return [
      { speaker: 'office-ai', text: '카드에서 답을 찾았어요!' },
      {
        speaker: 'hoho',
        text: 'AI가 어떤 자료를 보고 말했는지 확인해보자!',
      },
    ]
  }

  if (selectedCard === 'rumor') {
    return [
      {
        speaker: 'hoho',
        text: '확인되지 않은 자료를 사용하면 답이 틀릴 수 있어!',
      },
    ]
  }

  return [
    {
      speaker: 'hoho',
      text: '자료에 없으면 모른다고 말하는 것도 중요한 답이야!',
    },
  ]
}
