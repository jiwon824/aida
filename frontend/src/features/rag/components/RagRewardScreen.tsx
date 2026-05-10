import residentIconSrc from '@/assets/images/story/rag/rag-2/a-icon.webp'
import residentTitleSrc from '@/assets/images/story/rag/rag-2/a-title.webp'
import rumorIconSrc from '@/assets/images/story/rag/rag-2/b-icon.webp'
import rumorTitleSrc from '@/assets/images/story/rag/rag-2/b-title.webp'
import emptyIconSrc from '@/assets/images/story/rag/rag-2/c-icon.webp'
import emptyTitleSrc from '@/assets/images/story/rag/rag-2/c-title.webp'
import thinkCharacterSrc from '@/assets/images/story/rag/rag-2/ai_think.webp'
import lightSrc from '@/assets/images/story/rag/rag-2/light.webp'
import sirenSrc from '@/assets/images/story/rag/rag-2/siren.webp'
import speechBubbleSrc from '@/assets/images/story/rag/rag-2/speach_bubble2.webp'
import retryOrangeSrc from '@/assets/images/story/rag/rag-2/retry_orange.webp'
import residentButtonSrc from '@/assets/images/story/rag/rag-5/a-button.webp'
import rumorButtonSrc from '@/assets/images/story/rag/rag-5/b-button.webp'

import type { RagResidentProfile, RagSourceCardType } from '../types'
import RagMissionFrame from './RagMissionFrame'

type RagRewardScreenProps = {
  profile: RagResidentProfile
  cardType?: RagSourceCardType
  onGoQuiz: () => void
}

export default function RagRewardScreen({
  cardType = 'resident',
  onGoQuiz,
}: RagRewardScreenProps) {
  const isRumor = cardType === 'rumor'
  const isEmpty = cardType === 'empty'
  const cardTitleSrc = isEmpty ? emptyTitleSrc : isRumor ? rumorTitleSrc : residentTitleSrc
  const cardIconSrc = isEmpty ? emptyIconSrc : isRumor ? rumorIconSrc : residentIconSrc
  const buttonSrc = isRumor || isEmpty ? rumorButtonSrc : residentButtonSrc

  return (
    <RagMissionFrame
      title="RAG 자료 확인 정리"
      progressLabel="5 / 7"
      mainClassName="rag-a7-main"
    >
      <section className={`rag-a7-panel type-${cardType}`} aria-label="자료 확인 안내">
        <img className="rag-a7-think-character" src={thinkCharacterSrc} alt="" aria-hidden="true" />

        <img className="rag-a7-speech-bubble" src={speechBubbleSrc} alt="" aria-hidden="true" />
        {isRumor ? <img className="rag-a7-bubble-icon" src={sirenSrc} alt="" aria-hidden="true" /> : null}
        <p className="rag-a7-bubble-line rag-a7-bubble-line-small">
          {isEmpty ? '정보가 없으면' : isRumor ? '잘못된 자료를 넣으면' : '어떤 자료를 보느냐가'}
        </p>
        <p className="rag-a7-bubble-line rag-a7-bubble-line-large">
          {isEmpty ? (
            <>
              AI도 정확히 <strong>모를 수 있어!</strong>
            </>
          ) : isRumor ? (
            <>
              AI도 <strong>잘못 답해!</strong>
            </>
          ) : (
            <>
              정말 <strong>중요해요!</strong>
            </>
          )}
        </p>

        <button type="button" className="rag-a7-next-button" onClick={onGoQuiz}>
          <img src={buttonSrc} alt="" aria-hidden="true" />
          {isRumor || isEmpty ? <img className="rag-a7-retry-icon" src={retryOrangeSrc} alt="" aria-hidden="true" /> : null}
          <span>
            {isRumor || isEmpty ? '다시 골라볼래!' : '다음으로!'}
          </span>
        </button>

        <article className="rag-a7-source-card" aria-label={isEmpty ? '빈 카드' : isRumor ? '소문 카드' : '주민 카드'}>
          <img className="rag-a7-card-title" src={cardTitleSrc} alt="" aria-hidden="true" />
          <strong className="rag-a7-card-title-text">{isEmpty ? '빈 카드' : isRumor ? '소문 카드' : '주민 카드'}</strong>
          <img className="rag-a7-card-icon" src={cardIconSrc} alt="" aria-hidden="true" />
          <span className="rag-a7-card-caption">{isEmpty ? '정보 없음' : isRumor ? '누가 말한 이야기' : '직접 등록한 정보'}</span>
        </article>

        <aside className="rag-a7-memory-box" aria-label="기억해요">
          <div className="rag-a7-memory-inner" aria-hidden="true" />
          <div className="rag-a7-memory-badge">
            <img src={lightSrc} alt="" aria-hidden="true" />
            <strong>기억해요!</strong>
          </div>
          <p className="rag-a7-memory-text">
            AI는 넣어준 자료를 보고 답을 해요.
            <br />
            {isEmpty ? (
              <>
                <span>자료가 없으면 AI도 답을 찾기 어려워요!</span>
              </>
            ) : isRumor ? (
              <>
                <span>자료가 틀리면 답도 틀릴</span> 수 있어요!
              </>
            ) : (
              <>
                <span>어떤 자료를 봤는지</span> 확인해 보면 더 믿을 수 있어요!
              </>
            )}
          </p>
        </aside>
      </section>
    </RagMissionFrame>
  )
}
