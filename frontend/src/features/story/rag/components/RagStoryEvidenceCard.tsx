import type { StoryProfileDraft } from '../../utils/storyProfileDraft'

/**
 * 엔딩 구간에서 보여주는 "근거 화면" 카드입니다.
 *
 * RAG 학습 포인트는 "AI가 어떤 자료를 근거로 답했는가"이므로,
 * 플레이어 프로필 값을 작은 요약 카드 형태로 다시 보여줍니다.
 */
export default function RagStoryEvidenceCard({ profile }: { profile: StoryProfileDraft }) {
  return (
    <section className="rag-story-evidence-card">
      <strong>근거 화면</strong>
      <div className="rag-story-evidence-card-body">
        {/*
          `dl`, `dt`, `dd`는 "이름-값" 쌍을 표현하는 HTML 시맨틱 태그입니다.
          프로필 요약처럼 라벨과 값을 같이 보여줄 때 일반 `div`보다 의미가 더 분명합니다.
        */}
        <dl>
          <div>
            <dt>닉네임</dt>
            <dd>{profile.nickname}</dd>
          </div>
          <div>
            <dt>좋아하는 색</dt>
            <dd>{profile.favoriteColor}</dd>
          </div>
          <div>
            <dt>좋아하는 음식</dt>
            <dd>{profile.favoriteFood}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
