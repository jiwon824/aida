import type { CharacterSummary, MyProfile } from '@/api/user'
import { resolveCharacterImageSrc } from '@/features/profile/utils/profileForm'

type ProfileHeroPanelProps = {
  profile: MyProfile
  selectedCharacter: CharacterSummary | null
}

function formatDateTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

export default function ProfileHeroPanel({ profile, selectedCharacter }: ProfileHeroPanelProps) {
  return (
    <div className="profile-hero-panel">
      <div className="profile-avatar-stage" aria-label="선택한 캐릭터 미리보기">
        <div className="profile-avatar-glow" />
        <div className="profile-avatar-card">
          <span className="profile-avatar-fallback" aria-hidden="true">
            {selectedCharacter?.name.slice(0, 1) ?? profile.nickname.slice(0, 1)}
          </span>
          {selectedCharacter && (
            <img
              src={resolveCharacterImageSrc(selectedCharacter.imageUrl)}
              alt={`${selectedCharacter.name} 캐릭터`}
              onError={(event) => {
                event.currentTarget.style.display = 'none'
              }}
            />
          )}
        </div>
      </div>

      <div className="profile-hero-copy">
        <p className="profile-eyebrow">오늘의 학습 친구</p>
        <h1>{profile.nickname}</h1>
        <p>
          캐릭터와 닉네임은 학습 화면에서 나를 나타내는 작은 표식이에요. 너무 무거운
          프레임보다 선명한 선택 상태와 산뜻한 색감으로 정리했어요.
        </p>
        <dl className="profile-facts">
          <div>
            <dt>아이디</dt>
            <dd>{profile.loginId}</dd>
          </div>
          <div>
            <dt>시작한 날</dt>
            <dd>{formatDateTime(profile.createdAt)}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}