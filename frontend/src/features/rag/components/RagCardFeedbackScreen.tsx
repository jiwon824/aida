import type { RagInputCard } from '@/api/rag'
import rag5Book1Src from '@/assets/images/story/rag/rag-2/book_1.webp'
import rag5Book2Src from '@/assets/images/story/rag/rag-2/book_2.webp'
import rag5Book3Src from '@/assets/images/story/rag/rag-2/book_3.webp'
import rag5Book4Src from '@/assets/images/story/rag/rag-2/book_4.webp'
import ragA5BubbleIconSrc from '@/assets/images/story/rag/rag-2/find.webp'
import ragSearchLightSrc from '@/assets/images/story/rag/rag-2/light_1.webp'
import ragB5BookEmptySrc from '@/assets/images/story/rag/rag-2/book-3-empty.webp'
import ragCIconSrc from '@/assets/images/story/rag/rag-2/c-icon.webp'
import rag5Book3WideSrc from '@/assets/images/story/rag/rag-2/book3-empty-wide.webp'
import ragB5ColorIconSrc from '@/assets/images/story/rag/rag-2/color.webp'
import ragB5FoodIconSrc from '@/assets/images/story/rag/rag-2/food.webp'
import ragB5SpeechBubbleSrc from '@/assets/images/story/rag/rag-2/speach_bubble3.webp'
import ragA5SpeechBubbleSrc from '@/assets/images/story/rag/rag-2/speech_bubble_1.webp'
import ragA5TitleCorrectSrc from '@/assets/images/story/rag/rag-2/title_correct.webp'
import ragB5WrongAnswerSrc from '@/assets/images/story/rag/rag-2/wrong_answer.webp'
import ragPlayerImageSrc from '@/assets/images/story/rag/player_img.webp'
import ragA5EvidenceButtonSrc from '@/assets/images/story/rag/rag-5/a-button.webp'
import rag5BotFindBookSrc from '@/assets/images/story/rag/rag-5/bot_find_book.webp'
import rag5TwinkleSrc from '@/assets/images/story/rag/rag-5/twinkle.webp'
import ragB5BotQuestionSrc from '@/assets/sprites/characters/bot/rag/bot_question.webp'
import ragC5BotEmptySrc from '@/assets/sprites/characters/bot/rag/bot_empty.webp'
import ragA3AiSrc from '@/assets/sprites/characters/portraits/community_center_bot_pixel_obj1.webp'
import ragA4AiPortraitSrc from '@/assets/sprites/characters/portraits/community_center_bot_pixel_obj3.webp'
import ragA4AiSrc from '@/assets/sprites/characters/bot/rag/community_center_bot_pixel_obj3.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import { getPlayerCharacterAssets } from '@/features/story/utils/playerCharacterAssets'

import { getRagCharacterImage } from '../data/ragCharacterImages'
import { getRagMissionCard } from '../data/ragMissionCards'
import type { RagAnswerStatus, RagCandidateStatus, RagResidentProfile, RagScanPhase, RagSourceCardType } from '../types'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

type RagCardFeedbackScreenProps = {
  selectedCard: RagSourceCardType
  scanPhase: RagScanPhase
  residentProfile: RagResidentProfile
  candidateCards: RagInputCard[]
  candidateStatus?: RagCandidateStatus
  answerStatus: RagAnswerStatus
  answer: string
  errorMessage: string
  dialogIndex: number
  selectedCharacterId?: number | null
  onAdvanceDialog: () => void
  onGoEvidence: () => void
  onRetryAsk: () => Promise<void>
  onRetrySelection: () => void
  onScanTypewriterComplete?: () => void
}

type DialogueLine = {
  speaker: 'hoho' | 'ai' | 'office-ai'
  text: string
}

const RAG5_BOOK_IMAGES = [rag5Book1Src, rag5Book2Src, rag5Book3Src, rag5Book4Src]

export default function RagCardFeedbackScreen({
  selectedCard,
  scanPhase,
  residentProfile,
  candidateCards,
  candidateStatus = 'loading',
  answerStatus,
  answer,
  errorMessage,
  dialogIndex,
  selectedCharacterId = null,
  onAdvanceDialog,
  onGoEvidence,
  onRetryAsk,
  onRetrySelection,
  onScanTypewriterComplete,
}: RagCardFeedbackScreenProps) {
  const { playSFX } = useSFX()
  const playerAssets = getPlayerCharacterAssets(selectedCharacterId)
  const residentPlayerImageSrc = selectedCharacterId === 2 ? playerAssets.idlePortrait : ragPlayerImageSrc
  const residentPlayerImageClassName = selectedCharacterId === 2 ? 'rag-player2-card-image' : undefined
  const dialogueSequence = getDialogueSequence({
    selectedCard,
    scanPhase,
    answerStatus,
    errorMessage,
  })
  const currentDialog = dialogueSequence[Math.min(dialogIndex, dialogueSequence.length - 1)]
  const isLastDialog = dialogIndex >= dialogueSequence.length - 1
  const isCardScanPanel = (selectedCard === 'resident' || selectedCard === 'rumor' || selectedCard === 'empty')
    && (scanPhase === 'scanning-card' || (scanPhase === 'done' && (dialogIndex === 0 || (selectedCard === 'resident' && dialogIndex === 2))))
  const isResidentCardScanPanel = selectedCard === 'resident'
    && (scanPhase === 'scanning-card' || (scanPhase === 'done' && (dialogIndex === 0 || dialogIndex === 2)))
  const isResidentAnswerSummary = selectedCard === 'resident'
    && scanPhase === 'done'
    && dialogIndex === 1
  const isRumorMismatchPanel = selectedCard === 'rumor'
    && scanPhase === 'done'
    && dialogIndex === 1
  const isEmptyUnknownPanel = selectedCard === 'empty'
    && scanPhase === 'done'
    && dialogIndex === 1
  const shouldShowAdvanceButton = scanPhase !== 'scanning-card'
    && (!isLastDialog || (isResidentCardScanPanel && dialogIndex === 2))
  const advanceDialog = () => {
    onAdvanceDialog()
  }
  const advanceDialogWithClick = () => {
    playSFX('click', false, 0.5)
    onAdvanceDialog()
  }
  const goEvidence = () => {
    playSFX('paper_attach', false, 0.65)
    onGoEvidence()
  }
  const retryAsk = () => {
    playSFX('click', false, 0.5)
    void onRetryAsk()
  }
  const retrySelection = () => {
    playSFX('click', false, 0.5)
    onRetrySelection()
  }

  return (
    <RagMissionFrame
      title={scanPhase === 'searching-db' ? '자료 확인' : getProgressTitle(selectedCard, scanPhase)}
      progressLabel="3 / 7"
      mainClassName={scanPhase === 'searching-db' ? 'rag-db-search-main' : isRumorMismatchPanel ? 'rag-b5-main' : isEmptyUnknownPanel ? 'rag-c5-main' : isCardScanPanel || isResidentAnswerSummary ? 'rag-a3-main' : undefined}
      scene={scanPhase === 'searching-db' || isCardScanPanel || isResidentAnswerSummary || isRumorMismatchPanel || isEmptyUnknownPanel ? undefined : (
        <RagSceneLayer className={`rag-feedback-scene type-${selectedCard}`}>
          <RagCharacterSlot
            name="ai"
            src={getRagCharacterImage('ai', 'reading')}
            position="left"
            size="lg"
          />
        </RagSceneLayer>
      )}
      dialogue={scanPhase !== 'searching-db' && !isResidentAnswerSummary && !isRumorMismatchPanel && !isEmptyUnknownPanel && currentDialog && (
        <RagCharacterDialoguePanel
          speaker={currentDialog.speaker}
          action={isLastDialog ? renderAction() : null}
          characterImageSrc={scanPhase === 'scanning-card' || selectedCard === 'rumor' || selectedCard === 'empty' ? ragA3AiSrc : isCardScanPanel ? ragA4AiPortraitSrc : undefined}
          portraitClassName={isCardScanPanel ? 'rag-a3-dialogue-ai' : undefined}
          typewriterText={isCardScanPanel
            ? scanPhase === 'scanning-card'
              ? '카드에서 질문에 대한 답을 찾고 있어요'
              : currentDialog.text
            : undefined}
          typewriterSpeed={60}
          onTypewriterComplete={scanPhase === 'scanning-card' ? onScanTypewriterComplete : undefined}
          advanceDisabled={scanPhase === 'scanning-card' ? true : !shouldShowAdvanceButton}
          advanceLabel={shouldShowAdvanceButton ? '다음' : undefined}
          canAdvance={shouldShowAdvanceButton}
          onAdvance={shouldShowAdvanceButton ? advanceDialog : undefined}
        >
          <p>{scanPhase === 'scanning-card' ? '카드에서 질문에 대한 답을 찾고 있어요' : currentDialog.text}</p>
        </RagCharacterDialoguePanel>
      )}
    >
      {renderFeedbackContent()}
    </RagMissionFrame>
  )

  function renderFeedbackContent() {
    if (scanPhase === 'searching-db') {
      return renderSearchPanel()
    }

    if (scanPhase === 'scanning-card') {
      return renderScanPanel(false)
    }

    if (answerStatus === 'error') {
      return (
        <section className="rag-result-panel">
          <div className="rag-large-bubble">
            <p>{errorMessage || 'RAG 답변을 불러오지 못했어요.'}</p>
          </div>
        </section>
      )
    }

    if (selectedCard === 'resident') {
      return dialogIndex === 0 || dialogIndex === 2 ? renderScanPanel(true) : renderResidentAnswerPanel()
    }

    if (selectedCard === 'rumor') {
      return dialogIndex === 1 ? renderRumorMismatchPanel() : renderScanPanel(true)
    }

    if (selectedCard === 'empty') {
      return dialogIndex === 0 ? renderScanPanel(true) : renderEmptyUnknownPanel()
    }

    return renderUnknownPanel()
  }

  function renderSearchPanel() {
    const previewCards = createDbPreviewCards(residentProfile, candidateCards)

    return (
      <section className={`rag5-search-panel type-${selectedCard}`} aria-label={getSearchingTitle(selectedCard)}>
        <img className="rag5-search-bot" src={rag5BotFindBookSrc} alt="" aria-hidden="true" />
        <img className="rag5-twinkle big-left" src={rag5TwinkleSrc} alt="" aria-hidden="true" />
        <img className="rag5-twinkle small-left" src={rag5TwinkleSrc} alt="" aria-hidden="true" />
        <img className="rag5-twinkle small-right" src={rag5TwinkleSrc} alt="" aria-hidden="true" />
        <img className="rag5-twinkle big-right" src={rag5TwinkleSrc} alt="" aria-hidden="true" />
        <h2>
          답하기 전에,
          <br />
          <span>먼저 자료</span>를 찾아보고 있어요!
        </h2>
        <div className="rag5-search-divider rag5-search-progress" aria-hidden="true">
          <span />
          <i />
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
              data-scan-index={index + 1}
              key={`${card.name}-${index}`}
            >
              <img src={RAG5_BOOK_IMAGES[index % RAG5_BOOK_IMAGES.length]} alt="" aria-hidden="true" />
              <span className="rag5-book-scan-line" aria-hidden="true" />
              {card.target && <span className="rag5-book-found-glow" aria-hidden="true" />}
              <strong>{card.name}</strong>
            </article>
          ))}
        </div>
        <div className="rag5-search-note">
          <img className="rag5-search-note-light" src={ragSearchLightSrc} alt="" aria-hidden="true" />
          <span>알맞은 자료를 선택하면, AI가 <em>근거</em>를 바탕으로 답할 수 있어요!</span>
        </div>
        {candidateStatus === 'error' && (
          <div className="rag5-search-error">
            <p>자료를 찾지 못했어요. 다시 찾아볼까요?</p>
            <button type="button" onClick={retryAsk}>
              다시 찾아보기
            </button>
          </div>
        )}
      </section>
    )
  }

  function renderScanPanel(found: boolean) {
    if (selectedCard === 'resident' || selectedCard === 'rumor' || selectedCard === 'empty') {
      const isRumor = selectedCard === 'rumor'
      const isEmpty = selectedCard === 'empty'

      return (
        <section className={`rag-a3-scan-panel ${found ? 'found' : ''} type-${selectedCard}`} aria-label={found ? '카드에서 답을 찾았어요' : '카드에서 질문에 대한 답을 찾고 있어요'}>
          <img className="rag-a3-book" src={rag5Book3WideSrc} alt="" aria-hidden="true" />
          {!found && <span className="rag-a3-scan-line" aria-hidden="true" />}
          <div className="rag-a3-profile-frame" aria-hidden="true">
            <img className={residentPlayerImageClassName} src={residentPlayerImageSrc} alt="" />
          </div>
          <h2>{residentProfile.nickname}</h2>
          {isEmpty ? null : isRumor ? (
            <p>
              누가 그랬는데,
              <br />
              {residentProfile.nickname}는 <mark className={found ? 'active' : ''}>당근 케이크</mark>를 좋아한대!
            </p>
          ) : (
            <p>
              저는 <mark className={found ? 'active' : ''}>{residentProfile.favoriteColor}</mark>을 좋아하고,
              <br />
              <mark className={found ? 'active' : ''}>{residentProfile.favoriteFood}</mark>을 즐겨 먹는답니다.
            </p>
          )}
          {isRumor && found && (
            <>
              <span className="rag-a5-legacy-dialogue-text">소문 카드에는</span>
              <span className="rag-a5-legacy-dialogue-text">자료가 다르면 답도 달라질 수 있어요!</span>
              <span className="rag-a5-legacy-dialogue-text">다시 고르기</span>
            </>
          )}
        </section>
      )
    }

    return (
      <section className={`rag-book-scan-panel type-empty ${found ? 'found' : ''}`}>
        <div className="rag-book-scan-card">
          <span className={found ? 'rag-found-row' : 'rag-document-scan-line'} aria-hidden="true" />
          <div className="rag-book-copy empty">
            <h2>빈 자료</h2>
            <p>
              카드에 답이 될 만한 자료가 없어요.
              <br />
              AI는 자료에서 근거를 찾을 수 없답니다.
            </p>
          </div>
          <span className="rag-book-stamp" aria-hidden="true" />
        </div>
      </section>
    )
  }

  function renderResidentAnswerPanel() {
    return (
      <section
        className="rag-a5-answer-panel rag-answer-bubble-panel resident"
        aria-label="AI가 카드에서 찾은 답변"
        data-answer={answer || createResidentAnswer(residentProfile)}
      >
        <img className="rag-a5-answer-bot" src={ragA4AiSrc} alt="" aria-hidden="true" />
        <div className="rag-a5-answer-bubble">
          <img className="rag-a5-speech-bubble" src={ragA5SpeechBubbleSrc} alt="" aria-hidden="true" />
          <img className="rag-a5-title" src={ragA5TitleCorrectSrc} alt="" aria-hidden="true" />
          <img className="rag-a5-bubble-icon" src={ragA5BubbleIconSrc} alt="" aria-hidden="true" />
          <strong>찾았어요!</strong>
          <p>
            <span className="rag-a5-result-line">주민등록 책에서 찾았어요!</span>
            <span className="rag-a5-result-line">당신은</span>
            <span className="rag-a5-result-line rag-a5-nickname-line">
              <span className="rag-a5-result-keyword">{residentProfile.nickname}</span>님이시고,
            </span>
            <span className="rag-a5-result-line">
              좋아하는 색은 <span className="rag-a5-result-keyword">{residentProfile.favoriteColor}</span>,
            </span>
            <span className="rag-a5-result-line rag-a5-tight-lines">
              좋아하는 음식은
              <br />
              <span className="rag-a5-result-keyword">{residentProfile.favoriteFood}</span>이군요!
            </span>
          </p>
          <span className="rag-a5-legacy-dialogue-text">{currentDialog.text}</span>
          <span className="rag-a5-legacy-dialogue-text">저는 이 정보를 찾아보고 답했어요!</span>
          <button
            type="button"
            className="rag-a5-evidence-button rag-action-button evidence-button"
            aria-label="근거 보기"
            onClick={goEvidence}
          >
            <img src={ragA5EvidenceButtonSrc} alt="" aria-hidden="true" />
            <span>근거 확인하기</span>
          </button>
        </div>
      </section>
    )

    return (
      <section className="rag-result-panel rag-answer-bubble-panel resident">
        <div className="rag-answer-balloon">
          <span className="rag-answer-ribbon">찾았어요!</span>
          <p>{answer || createResidentAnswer(residentProfile)}</p>
          <button
            type="button"
            className="rag-action-button evidence-button"
            aria-label="근거 보기"
            onClick={goEvidence}
          >
            근거 확인하기
          </button>
        </div>
      </section>
    )
  }

  function renderRumorMismatchPanel() {
    return (
      <section className="rag-b5-mismatch-panel" aria-label="확인 결과가 달라요">
        <img className="rag-b5-wrong-answer" src={ragB5WrongAnswerSrc} alt="" aria-hidden="true" />
        <strong className="rag-b5-wrong-title">확인 결과가 달라요!</strong>

        <img className="rag-b5-bot" src={ragB5BotQuestionSrc} alt="" aria-hidden="true" />

        <div className="rag-b5-bubble">
          <img src={ragB5SpeechBubbleSrc} alt="" aria-hidden="true" />
          <p>
            {residentProfile.nickname}님이
            <br />
            <mark>당근케이크</mark>를 좋아한다고
            <br />
            적혀있어요
          </p>
          <button type="button" className="rag-b5-why-button" onClick={advanceDialogWithClick}>
            <img src={ragA5EvidenceButtonSrc} alt="" aria-hidden="true" />
            <span>왜 달라졌을까?</span>
          </button>
        </div>

        <article className="rag-b5-card" aria-label="확인한 주민 카드">
          <img className="rag-b5-card-book" src={ragB5BookEmptySrc} alt="" aria-hidden="true" />
          <div className="rag-b5-card-profile">
            <img className={residentPlayerImageClassName} src={residentPlayerImageSrc} alt="" aria-hidden="true" />
          </div>
          <h2>{residentProfile.nickname}</h2>
          <div className="rag-b5-card-field color">
            <img src={ragB5ColorIconSrc} alt="" aria-hidden="true" />
            <strong>{residentProfile.favoriteColor}</strong>
          </div>
          <div className="rag-b5-card-field food">
            <img src={ragB5FoodIconSrc} alt="" aria-hidden="true" />
            <strong>{residentProfile.favoriteFood}</strong>
            <span aria-hidden="true" />
          </div>
        </article>
      </section>
    )
  }

  function renderUnknownPanel() {
    return (
      <section className="rag-result-panel rag-answer-bubble-panel empty">
        <div className="rag-answer-balloon calm">
          <span className="rag-answer-ribbon gray">정보가 없어요</span>
          <p>
            자료에 정보가 없어서 정확히 모르겠어요.
            <br />
            모르는 건 모른다고 말하는 것도 중요해요!
          </p>
        </div>
      </section>
    )
  }

  function renderEmptyUnknownPanel() {
    return (
      <section className="rag-c5-empty-panel" aria-label="정보가 없어서 모르겠어요">
        <img className="rag-c5-bot" src={ragC5BotEmptySrc} alt="" aria-hidden="true" />
        <div className="rag-c5-bubble">
          <img src={ragB5SpeechBubbleSrc} alt="" aria-hidden="true" />
          <img className="rag-c5-icon" src={ragCIconSrc} alt="" aria-hidden="true" />
          <p className="rag-c5-text">
            정보가 없어서
            <br />
            모르겠어요<span className="rag-c5-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span>
          </p>
          <button type="button" className="rag-c5-next-button" onClick={advanceDialogWithClick}>
            <img src={ragA5EvidenceButtonSrc} alt="" aria-hidden="true" />
            <span>왜 그럴까요?</span>
          </button>
        </div>
      </section>
    )
  }

  function renderAction() {
    if (scanPhase !== 'done') return null

    if (answerStatus === 'error') {
      return (
        <div className="rag-action-row">
          <button type="button" className="rag-action-button secondary" onClick={retrySelection}>
            자료 다시 선택하기
          </button>
          <button type="button" className="rag-action-button" onClick={retryAsk}>
            다시 시도하기
          </button>
        </div>
      )
    }

    if (selectedCard === 'resident' && answerStatus === 'success') {
      return null
    }

    return (
      <button type="button" className="rag-action-button" onClick={retrySelection}>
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
      target: candidateCards.length === 1 || card.ownerName === residentProfile.nickname || index === 2,
    }))
  }

  return [
    { name: '주민 1', target: false },
    { name: '주민 2', target: false },
    { name: residentProfile.nickname, target: true },
    { name: '주민 3', target: false },
  ]
}

function getProgressTitle(selectedCard: RagSourceCardType, scanPhase: RagScanPhase): string {
  if (scanPhase === 'scanning-card') return '자료 읽는 중'
  if (selectedCard === 'resident') return '답변 확인'
  if (selectedCard === 'rumor') return '소문 카드 결과'
  return '빈 카드 결과'
}

function getSearchingTitle(selectedCard: RagSourceCardType): string {
  if (selectedCard === 'resident') return '질문과 관련된 주민을 찾고 있어요!'
  if (selectedCard === 'rumor') return '소문 자료를 찾고 있어요!'
  return '빈 자료를 확인하고 있어요!'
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
    return [{ speaker: 'office-ai', text: '질문과 관련된 주민을 찾고 있어요!' }]
  }

  if (scanPhase === 'scanning-card') {
    return [{ speaker: 'ai', text: `${getRagMissionCard(selectedCard).title}에서 질문에 대한 답을 찾고 있어요.` }]
  }

  if ((selectedCard === 'resident' || selectedCard === 'rumor') && answerStatus !== 'error') {
    return [
      { speaker: 'ai', text: '카드에서 답을 찾았어요!\n찾은 내용을 바탕으로 답변을 정리할게요!' },
      { speaker: 'ai', text: '이제 찾은 내용을 바탕으로 답할게요!' },
      { speaker: 'ai', text: '저는 이 정보를 찾아보고 답했어요!' },
    ]
  }


  if (selectedCard === 'empty' && answerStatus !== 'error') {
    return [
      { speaker: 'ai', text: '카드에 정보가 비어있어요..' },
      { speaker: 'ai', text: '정보가 없는 자료로는 답을 찾기 어려워요.' },
    ]
  }

  if (answerStatus === 'error') {
    return [{ speaker: 'ai', text: errorMessage || 'RAG 답변을 불러오지 못했어요.' }]
  }

  if (selectedCard === 'resident') {
    return [
      { speaker: 'ai', text: '카드에서 답을 찾았어요! 찾은 내용을 바탕으로 답변을 정리할게요!' },
      { speaker: 'ai', text: '저는 이 정보를 찾아보고 답했어요!' },
    ]
  }

  return [
    { speaker: 'hoho', text: '자료가 없으면 AI도 답을 찾기 어려워요!' },
  ]
}
