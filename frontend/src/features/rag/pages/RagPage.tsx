import { useNavigate } from 'react-router-dom'

export default function RagPage() {
  const navigate = useNavigate()

  return (
    <main className="rag-page rag-page-story-bridge">
      <section className="rag-story-bridge-card">
        <span className="rag-story-bridge-kicker">RAG 체험 구간</span>
        <h1>자료 카드 선택 미니게임</h1>
        <p>
          현재 이 페이지는 스토리 복귀 동선을 연결하는 임시 화면입니다. 실제 체험 구현이 들어오면 이 위치에서
          주민 카드, 소문 카드, 빈 카드 선택이 이어집니다.
        </p>
        <div className="rag-story-bridge-actions">
          <button type="button" onClick={() => navigate('/story/rag?phase=ending')}>
            체험 완료 후 스토리로 돌아가기
          </button>
          <button type="button" onClick={() => navigate('/story/rag')}>
            처음 스토리 다시 보기
          </button>
        </div>
      </section>
    </main>
  )
}
