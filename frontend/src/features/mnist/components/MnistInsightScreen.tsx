type MnistInsightScreenProps = {
  isRound2: boolean
  onNext: () => void
}

export default function MnistInsightScreen({ isRound2, onNext }: MnistInsightScreenProps) {
  return (
    <div className="mnist-center-screen">
      <div className="mnist-panel mnist-insight-panel">
        <h2>{isRound2 ? '더 똑똑해지려면? 🤔' : '왜 멍청할까? 🤔'}</h2>
        <p className="mnist-insight-body">
          {isRound2 ? (
            <>
              혹시 AI가 아직도 헷갈려 하는 숫자가 있나요? 🤔<br />
              같은 숫자라도 <strong>크게, 작게, 또는 삐뚤게</strong> 쓰면 AI는 다른 글자라고 착각할 수 있어요.<br />
              이번에는 일부러 더 다양하고 특이한 모양의 숫자를 가르쳐볼까요?
            </>
          ) : (
            <>
              방금 AI가 내가 쓴 숫자를 엉뚱하게 맞혔나요? 🤣<br />
              지금의 AI는 아기처럼 많은 글씨를 본 적이 없어서 그래요!<br />
              여러분이 직접 선생님이 되어 진짜 숫자의 모습을 여러 장 가르쳐 주면 어떨까요?
            </>
          )}
        </p>
        <button type="button" className="btn-confirm mnist-next-button" onClick={onNext}>
          다음 단계로 →
        </button>
      </div>
    </div>
  )
}
