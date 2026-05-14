import { useSFX } from '@/features/story/shared/hooks/useSFX'

import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagMissionFrame from './RagMissionFrame'

type RagQuizScreenProps = {
  quizAnswered: boolean
  quizErrorMessage: string
  onChooseAnswer: (isCorrect: boolean) => void
  onGoDone: () => void
}

export default function RagQuizScreen({
  quizAnswered,
  quizErrorMessage,
  onChooseAnswer,
  onGoDone,
}: RagQuizScreenProps) {
  const { playSFX } = useSFX()
  const chooseAnswer = (isCorrect: boolean) => {
    playSFX(isCorrect ? 'success' : 'pop_wrong', false, isCorrect ? 0.65 : 0.45)
    onChooseAnswer(isCorrect)
  }
  const goDone = () => {
    playSFX('click', false, 0.5)
    onGoDone()
  }

  return (
    <RagMissionFrame
      title="학습 확인"
      progressLabel="6 / 7"
      dialogue={(
        <RagCharacterDialoguePanel
          speaker="hoho"
          action={quizAnswered && (
            <button type="button" className="rag-action-button" onClick={goDone}>
              미션 종료
            </button>
          )}
        >
          <p>
            {quizAnswered
              ? '정답이에요! AI의 답을 볼 때는 근거를 확인해야 해.'
              : 'AI가 정확하게 답하려면 가장 중요한 건 뭐였지?'}
          </p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className="rag-quiz-panel">
        <h2>AI가 정확하게 답하려면?</h2>
        <div className="rag-quiz-options">
          <button
            type="button"
            className="rag-quiz-option"
            disabled={quizAnswered}
            onClick={() => chooseAnswer(false)}
          >
            아무 정보나 많이 주기
          </button>
          <button
            type="button"
            className={`rag-quiz-option ${quizAnswered ? 'correct' : ''}`}
            disabled={quizAnswered}
            onClick={() => chooseAnswer(true)}
          >
            정확한 자료를 주고 답하게 하기
          </button>
          <button
            type="button"
            className="rag-quiz-option"
            disabled={quizAnswered}
            onClick={() => chooseAnswer(false)}
          >
            AI가 스스로 상상해서 대답하게 하기
          </button>
        </div>
        {quizErrorMessage ? <p className="rag-quiz-error">{quizErrorMessage}</p> : null}
      </section>
    </RagMissionFrame>
  )
}
