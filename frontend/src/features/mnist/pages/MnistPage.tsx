const predictionItems = [
  { label: '7', score: '82%' },
  { label: '1', score: '11%' },
  { label: '9', score: '4%' },
]

const guideSteps = [
  '왼쪽 그리기 판에 숫자를 천천히 적어보세요.',
  '지우기 버튼으로 다시 쓰고, 준비되면 AI 예측을 눌러보세요.',
  '오른쪽 패널에서 가장 유력한 숫자와 후보를 확인할 수 있습니다.',
]

export default function MnistPage() {
  return (
    <section className="modal-9slice mnist-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">MNIST 숫자 학습소</div>
        <div className="lh-right" />
      </div>

      <div className="mnist-hero">
        <div>
          <p className="mnist-eyebrow">HANDWRITING PLAYGROUND</p>
          <h1 className="mnist-title">손글씨 숫자를 그리고 AI의 예측을 확인해보세요.</h1>
        </div>
        <p className="mnist-description">
          먼저 화면 흐름과 정보 구조를 맞춘 기본 퍼블리싱 단계입니다. 실제 캔버스 입력과 예측 연동은
          다음 커밋에서 이어서 붙일 수 있게 자리만 정리했습니다.
        </p>
      </div>

      <div className="mnist-board">
        <section className="mnist-panel mnist-draw-panel">
          <div className="mnist-panel-head">
            <div>
              <p className="mnist-panel-kicker">DRAW BOARD</p>
              <h2>숫자 그리기</h2>
            </div>
            <span className="mnist-badge">28 x 28 입력 예정</span>
          </div>

          <div className="mnist-canvas-shell" aria-hidden="true">
            <div className="mnist-canvas-grid" />
            <div className="mnist-canvas-placeholder">
              <span className="mnist-canvas-digit">7</span>
              <span>캔버스 연결 전</span>
            </div>
          </div>

          <div className="mnist-action-row">
            <button type="button" className="btn-confirm blue mnist-action-button">
              다시 쓰기
            </button>
            <button type="button" className="btn-confirm mnist-action-button">
              AI 예측하기
            </button>
          </div>

          <div className="mnist-tip-box">
            <p className="mnist-tip-title">플레이 팁</p>
            <ul className="mnist-tip-list">
              {guideSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mnist-side-column">
          <article className="mnist-panel mnist-result-panel">
            <div className="mnist-panel-head">
              <div>
                <p className="mnist-panel-kicker">PREDICTION</p>
                <h2>예측 결과</h2>
              </div>
              <span className="mnist-status idle">준비됨</span>
            </div>

            <div className="mnist-highlight-card">
              <p className="mnist-highlight-label">가장 유력한 숫자</p>
              <div className="mnist-highlight-main">
                <strong>7</strong>
                <span>정확도 82%</span>
              </div>
              <p className="mnist-highlight-copy">획이 또렷하고 상단 각도가 살아 있어 7로 판단했어요.</p>
            </div>

            <div className="mnist-ranking">
              {predictionItems.map((item, index) => (
                <div key={item.label} className="mnist-rank-item">
                  <span className="mnist-rank-order">TOP {index + 1}</span>
                  <strong className="mnist-rank-digit">{item.label}</strong>
                  <span className="mnist-rank-score">{item.score}</span>
                </div>
              ))}
            </div>
          </article>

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
        </section>
      </div>
    </section>
  )
}
