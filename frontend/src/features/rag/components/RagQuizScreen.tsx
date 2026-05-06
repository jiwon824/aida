import { getRagCharacterImage } from '../data/ragCharacterImages'
import RagCharacterDialoguePanel from './RagCharacterDialoguePanel'
import RagCharacterSlot from './RagCharacterSlot'
import RagMissionFrame from './RagMissionFrame'
import RagSceneLayer from './RagSceneLayer'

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
  return (
    <RagMissionFrame
      title="학습 확인"
      progressLabel="6 / 7"
      scene={(
        <RagSceneLayer>
          <RagCharacterSlot
            name="ai"
            src={getRagCharacterImage('ai', 'idle')}
            position="center"
            size="lg"
          />
          <RagCharacterSlot
            name="hoho"
            src={getRagCharacterImage('hoho', 'sitting')}
            position="left"
            size="md"
          />
        </RagSceneLayer>
      )}
      dialogue={(
        <RagCharacterDialoguePanel
          speaker={quizAnswered ? 'hoho' : 'ai'}
          action={quizAnswered && (
            <button type="button" className="rag-action-button" onClick={onGoDone}>
              미션 종료
            </button>
          )}
        >
          <p>
            {quizAnswered
              ? '정답이에요! AI에게 올바른 자료를 주는 것이 아주 중요하답니다.'
              : '마지막으로 오늘 배운 걸 확인해볼까?'}
          </p>
        </RagCharacterDialoguePanel>
      )}
    >
      <section className="rag-quiz-panel">
        <strong>AI가 정확하게 답하려면 가장 중요한 건 무엇일까요?</strong>
        <div className="rag-quiz-options">
          <button
            type="button"
            className="rag-quiz-option"
            disabled={quizAnswered}
            onClick={() => onChooseAnswer(false)}
          >
            아무 정보나 많이 주기
          </button>
          <button
            type="button"
            className={`rag-quiz-option ${quizAnswered ? 'correct' : ''}`}
            disabled={quizAnswered}
            onClick={() => onChooseAnswer(true)}
          >
            정확한 자료를 주고 보고 답하게 하기
          </button>
          <button
            type="button"
            className="rag-quiz-option"
            disabled={quizAnswered}
            onClick={() => onChooseAnswer(false)}
          >
            AI가 스스로 상상해서 대답하게 하기
          </button>
        </div>
        {quizErrorMessage ? <p className="rag-quiz-error">{quizErrorMessage}</p> : null}
      </section>
    </RagMissionFrame>
  )
}
