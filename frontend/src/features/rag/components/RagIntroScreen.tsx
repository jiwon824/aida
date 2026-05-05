import RagMissionFrame from './RagMissionFrame'

type RagIntroScreenProps = {
  onNext: () => void
}

export default function RagIntroScreen({ onNext }: RagIntroScreenProps) {
  return (
    <RagMissionFrame
      title="자료 카드 선택 미션"
      progressLabel="1 / 6"
    >
      <section className="rag-intro-wireframe" aria-label="RAG 자료 카드 선택 미션 안내">
        <div className="rag-intro-game-title">[🎮 인터랙션 미니게임 — 어떤 자료를 넣어야 할까?]</div>
        <div className="rag-intro-start-panel">
          <span className="rag-intro-start-kicker">MISSION START</span>
          <strong>자료 카드 미니게임</strong>
          <p>
            시작하면 자료 카드 3장이 펼쳐져요.
            <br />
            주민 등록에 넣을 수 있는 자료를 골라보세요.
          </p>
        </div>
        <button className="rag-intro-start-button" type="button" onClick={onNext}>
          시작하기
        </button>
      </section>
    </RagMissionFrame>
  )
}
