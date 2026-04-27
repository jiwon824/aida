import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ApiError } from '@/api/client'
import {
  fetchCharacters,
  fetchMyProfile,
  updateMyProfile,
  type CharacterSummary,
  type MyProfile,
} from '@/api/user'
import { useAuth } from '@/hooks/useAuth'
import ProfileHeroPanel from '@/features/profile/components/ProfileHeroPanel'
import ProfileStatusPanel from '@/features/profile/components/ProfileStatusPanel'
import { isProfilePreviewMode, previewCharacters, previewProfile } from '@/features/profile/data/profilePreview'
import {
  createVisibleCharacters,
  getNicknameValidationMessage,
  hasProfileChanges,
  normalizeSelectedCharacterId,
  resolveCharacterImageSrc,
} from '@/features/profile/utils/profileForm'

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError || error instanceof Error ? error.message : fallback
}

export default function ProfilePage() {
  const { refreshSession } = useAuth()
  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [characters, setCharacters] = useState<CharacterSummary[]>([])
  const [nickname, setNickname] = useState('')
  const [selectedCharacterId, setSelectedCharacterId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [characterError, setCharacterError] = useState('')
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const visibleCharacters = useMemo(
    () => createVisibleCharacters(characters, profile?.selectedCharacter),
    [characters, profile?.selectedCharacter],
  )

  const selectedCharacter = useMemo(
    () => visibleCharacters.find((character) => character.characterId === selectedCharacterId) ?? null,
    [selectedCharacterId, visibleCharacters],
  )

  const hasChanges = profile
    ? hasProfileChanges(
        nickname,
        profile.nickname,
        selectedCharacterId,
        profile.selectedCharacter?.characterId ?? null,
      )
    : false

  useEffect(() => {
    let cancelled = false

    async function loadProfile() {
      setLoading(true)
      setLoadError('')
      setCharacterError('')

      const preview = isProfilePreviewMode()
      if (preview) {
        setProfile(previewProfile)
        setNickname(previewProfile.nickname)
        setSelectedCharacterId(previewProfile.selectedCharacter?.characterId ?? null)
        setCharacters(previewCharacters)
        setLoading(false)
        return
      }

      const [profileResult, charactersResult] = await Promise.allSettled([
        fetchMyProfile(),
        fetchCharacters(),
      ])

      if (cancelled) {
        return
      }

      if (profileResult.status === 'rejected') {
        setLoadError(getErrorMessage(profileResult.reason, '프로필 정보를 불러오지 못했어요.'))
        setLoading(false)
        return
      }

      const nextProfile = profileResult.value
      const nextCharacters = charactersResult.status === 'fulfilled'
        ? charactersResult.value.characters
        : []

      if (charactersResult.status === 'rejected') {
        setCharacterError('캐릭터 목록을 잠시 불러오지 못했어요. 현재 선택 캐릭터와 닉네임 수정은 계속 사용할 수 있어요.')
      }

      setProfile(nextProfile)
      setNickname(nextProfile.nickname)
      setSelectedCharacterId(nextProfile.selectedCharacter?.characterId ?? null)
      setCharacters(nextCharacters)
      setLoading(false)
    }

    void loadProfile()

    return () => {
      cancelled = true
    }
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!profile || saving) return

    setFormError('')
    setSuccessMessage('')

    const validationMessage = getNicknameValidationMessage(nickname)
    if (validationMessage) {
      setFormError(validationMessage)
      return
    }

    if (!hasChanges) {
      setSuccessMessage('바꿀 내용이 없어요. 지금 모습 그대로 저장되어 있어요.')
      return
    }

    const requestBody = {
      nickname: nickname.trim(),
      selectedCharacterId: normalizeSelectedCharacterId(selectedCharacterId),
    }

    setSaving(true)
    if (isProfilePreviewMode()) {
      const previewSelectedCharacter = visibleCharacters.find(
        (character) => character.characterId === requestBody.selectedCharacterId,
      ) ?? null
      setProfile({
        ...profile,
        nickname: requestBody.nickname,
        selectedCharacter: previewSelectedCharacter,
      })
      setNickname(requestBody.nickname)
      setSuccessMessage('미리보기 모드에서 프로필 저장 흐름을 확인했어요.')
      setSaving(false)
      return
    }

    try {
      const updatedProfile = await updateMyProfile(requestBody)
      const nextProfile = {
        ...profile,
        nickname: updatedProfile.nickname,
        selectedCharacter: updatedProfile.selectedCharacter,
      }

      setProfile(nextProfile)
      setNickname(nextProfile.nickname)
      setSelectedCharacterId(nextProfile.selectedCharacter?.characterId ?? null)
      setSuccessMessage('프로필이 저장됐어요. 다음 학습부터 이 모습으로 시작해요.')
      void refreshSession()
    } catch (error) {
      setFormError(getErrorMessage(error, '프로필을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <ProfileStatusPanel title="프로필 준비 중" message="농장 친구 정보를 불러오고 있어요..." />
  }

  if (loadError || !profile) {
    return (
      <ProfileStatusPanel title="프로필" message={loadError || '프로필 정보를 찾지 못했어요.'} isError />
    )
  }

  return (
    <section className="profile-shell modal-9slice">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">내 농장 프로필</div>
        <div className="lh-right" />
      </div>

      <ProfileHeroPanel profile={profile} selectedCharacter={selectedCharacter} />

      <form className="profile-form-panel" onSubmit={handleSubmit}>
        <label className="profile-field">
          <span>닉네임</span>
          <input
            id="profile-nickname"
            name="nickname"
            className="pixel-input profile-input"
            type="text"
            value={nickname}
            minLength={2}
            maxLength={20}
            onChange={(event) => setNickname(event.target.value)}
            disabled={saving}
          />
        </label>

        <fieldset className="profile-character-fieldset">
          <legend>캐릭터 선택</legend>
          {characterError && <p className="profile-inline-note">{characterError}</p>}
          <div className="profile-character-grid">
            <button
              type="button"
              className={`profile-character-card ${selectedCharacterId === null ? 'selected' : ''}`}
              onClick={() => setSelectedCharacterId(null)}
              disabled={saving}
            >
              <span className="profile-character-empty">?</span>
              <strong>아직 고르지 않기</strong>
              <small>캐릭터 없이 시작</small>
            </button>

            {visibleCharacters.map((character) => (
              <button
                key={character.characterId}
                type="button"
                className={`profile-character-card ${selectedCharacterId === character.characterId ? 'selected' : ''}`}
                onClick={() => setSelectedCharacterId(character.characterId)}
                disabled={saving}
              >
                <span className="profile-character-thumb">
                  <span aria-hidden="true">{character.name.slice(0, 1)}</span>
                  <img
                    src={resolveCharacterImageSrc(character.imageUrl)}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.style.display = 'none'
                    }}
                  />
                </span>
                <strong>{character.name}</strong>
                {character.description && <small>{character.description}</small>}
              </button>
            ))}
          </div>
        </fieldset>

        {(formError || successMessage) && (
          <p className={formError ? 'profile-message error' : 'profile-message success'}>
            {formError || successMessage}
          </p>
        )}

        <div className="profile-actions">
          <button className="btn-confirm profile-save" type="submit" disabled={saving || !hasChanges}>
            <span className="ui-icon ui-confirm" aria-hidden="true" />
            {saving ? '저장 중...' : '프로필 저장'}
          </button>
        </div>
      </form>
    </section>
  )
}