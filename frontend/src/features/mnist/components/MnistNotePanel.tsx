export default function MnistNotePanel() {
  return (
    <article className="mnist-panel mnist-log-panel">
      <div className="mnist-panel-head">
        <div>
          <p className="mnist-panel-kicker">SESSION NOTE</p>
          <h2>학습 메모</h2>
        </div>
      </div>

      <div className="mnist-note-card">
        <p>현재 단계에서는 입력 상태, 결과 상태, 액션 버튼 구성을 먼저 고정합니다.</p>
        <p>다음 단계에서는 캔버스 컴포넌트, 예측 결과 패널, 상태 배너를 분리하기 좋게 구조를 유지합니다.</p>
      </div>
    </article>
  )
}
