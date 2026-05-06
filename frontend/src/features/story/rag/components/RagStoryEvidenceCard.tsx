import type { StoryProfileDraft } from '../../utils/storyProfileDraft'

export default function RagStoryEvidenceCard({ profile }: { profile: StoryProfileDraft }) {
  return (
    <section className="rag-story-evidence-card">
      <strong>근거 화면</strong>
      <div className="rag-story-evidence-card-body">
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
