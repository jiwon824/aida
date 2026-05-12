type MnistInsightScreenProps = {
  onNext: () => void
}

export default function MnistInsightScreen({ onNext }: MnistInsightScreenProps) {
  return (
    <div className="mnist-center-screen">
      <div className="mnist-panel mnist-insight-panel">
        <h2>더 똑똑해지려면? 🤔</h2>
        <p className="mnist-insight-body">
          혹시 AI가 아직도 헷갈려 하는 숫자가 있나요? 🤔<br />
          같은 숫자라도 <strong>크게, 작게, 또는 삐뚤게</strong> 쓰면 AI는 다른 글자라고 착각할 수 있어요.<br />
          이번에는 일부러 더 다양하고 특이한 모양의 숫자를 가르쳐볼까요?
        </p>
        <button type="button" className="btn-confirm mnist-next-button" onClick={onNext}>
          다음 단계로 →
        </button>
      </div>
    </div>
  )
}
