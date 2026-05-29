import titleFrameSrc from '@/assets/images/story/rag/rag-2/title_frame.webp'
import { useSFX } from '@/features/story/shared/hooks/useSFX'

import RagMissionFrame from './RagMissionFrame'

type RagIntroScreenProps = {
  onNext: () => void
}

export default function RagIntroScreen({ onNext }: RagIntroScreenProps) {
  const { playSFX } = useSFX()
  const startMission = () => {
    playSFX('click', false, 0.5)
    onNext()
  }

  return (
    <RagMissionFrame title="자료 카드 미니게임" progressLabel="1 / 7">
      <section className="rag-intro-wireframe" aria-label="RAG 자료 카드 미니게임 안내">
        <div className="rag-intro-start-panel">
          <img className="rag-intro-title-frame" src={titleFrameSrc} alt="" aria-hidden="true" />
          <span className="rag-intro-start-kicker">MISSION START</span>
          <strong>자료 카드 미니게임</strong>
          <p>
            시작하면 자료 카드 3장이 펼쳐져요.
            <br />
            주민 등록에 넣을 수 있는 자료를 골라보세요.
          </p>
          <button className="rag-intro-start-button" type="button" onClick={startMission}>
            시작하기
          </button>
        </div>
      </section>
    </RagMissionFrame>
  )
}
