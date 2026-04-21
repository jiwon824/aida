import ModuleCard from '@/features/home/components/ModuleCard'

export default function HomePage() {
  return (
    <section className="modal-9slice select-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">무엇을 학습시켜 볼까요?</div>
        <div className="lh-right" />
      </div>

      <div className="select-cards-container">
        <ModuleCard
          to="/mnist"
          icon="✏️"
          title="숫자 맞추기"
          description={'직접 숫자를 그려서\nAI에게 가르쳐 봅니다.'}
        />
        <ModuleCard
          to="/pet"
          icon="🐶"
          title="동물 분류하기"
          description={'동물 사진을 보여주고\n어떤 동물인지 맞추게 합니다.'}
        />
        <ModuleCard
          to="/rag"
          icon="📚"
          title="도서관 사서"
          description={'지식 카드를 모아서\nAI에게 질문해 봅니다.'}
        />
      </div>
    </section>
  )
}
