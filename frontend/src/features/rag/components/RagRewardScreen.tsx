import ragA7CardIconSrc from '@/assets/images/story/rag/rag-2/a-icon.webp'
import ragA7CardTitleSrc from '@/assets/images/story/rag/rag-2/a-title.webp'
import ragA7ThinkSrc from '@/assets/images/story/rag/rag-2/ai_think.webp'
import ragA7LightSrc from '@/assets/images/story/rag/rag-2/light.webp'
import ragA7SpeechBubbleSrc from '@/assets/images/story/rag/rag-2/speach_bubble2.webp'
import ragA7ButtonSrc from '@/assets/images/story/rag/rag-5/a-button.webp'

import type { RagResidentProfile } from '../types'
import RagMissionFrame from './RagMissionFrame'

type RagRewardScreenProps = {
  profile: RagResidentProfile
  onGoQuiz: () => void
}

export default function RagRewardScreen({
  onGoQuiz,
}: RagRewardScreenProps) {
  return (
    <RagMissionFrame
      title="RAG 자료 확인 정리"
      progressLabel="5 / 7"
      mainClassName="rag-a7-main"
    >
      <section className="rag-a7-panel" aria-label="자료 확인 안내">
        <img className="rag-a7-think-character" src={ragA7ThinkSrc} alt="" aria-hidden="true" />

        <img className="rag-a7-speech-bubble" src={ragA7SpeechBubbleSrc} alt="" aria-hidden="true" />
        <p className="rag-a7-bubble-line rag-a7-bubble-line-small">어떤 자료를 보느냐가</p>
        <p className="rag-a7-bubble-line rag-a7-bubble-line-large">
          정말 <strong>중요해요!</strong>
        </p>

        <button type="button" className="rag-a7-next-button" onClick={onGoQuiz}>
          <img src={ragA7ButtonSrc} alt="" aria-hidden="true" />
          <span>다음으로!</span>
        </button>

        <article className="rag-a7-source-card" aria-label="주민 카드">
          <img className="rag-a7-card-title" src={ragA7CardTitleSrc} alt="" aria-hidden="true" />
          <strong className="rag-a7-card-title-text">주민 카드</strong>
          <img className="rag-a7-card-icon" src={ragA7CardIconSrc} alt="" aria-hidden="true" />
          <span className="rag-a7-card-caption">직접 등록한 정보</span>
        </article>

        <aside className="rag-a7-memory-box" aria-label="기억해요">
          <div className="rag-a7-memory-inner" aria-hidden="true" />
          <div className="rag-a7-memory-badge">
            <img src={ragA7LightSrc} alt="" aria-hidden="true" />
            <strong>기억해요!</strong>
          </div>
          <p className="rag-a7-memory-text">
            AI는 넣어준 자료를 보고 답을 해요.
            <br />
            <span>어떤 자료를 봤는지</span> 확인해 보면 더 믿을 수 있어요!
          </p>
        </aside>
      </section>
    </RagMissionFrame>
  )
}
