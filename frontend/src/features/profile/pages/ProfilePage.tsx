import { useEffect, useMemo, useState, type FormEvent } from 'react'

import { ApiError } from '@/api/client'
import {
  fetchCharacters,
  fetchMyProfile,
  updateMyProfile,
  type CharacterSummary,
  type MyProfile,
} from '@/api/user'
import ProfileHeroPanel from '@/features/profile/components/ProfileHeroPanel'
import ProfileStatusPanel from '@/features/profile/components/ProfileStatusPanel'
import {
  isProfilePreviewMode,
  previewCharacters,
  previewProfile,
} from '@/features/profile/data/profilePreview'
import {
  createVisibleCharacters,
  hasProfileChanges,
  normalizeSelectedCharacterId,
  resolveCharacterImageSrc,
} from '@/features/profile/utils/profileForm'
import { useAuth } from '@/hooks/useAuth'

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError || error instanceof Error ? error.message : fallback
}

export default function ProfilePage() {
  const { refreshSession } = useAuth()
  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [characters, setCharacters] = useState<CharacterSummary[]>([])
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
    ? hasProfileChanges(selectedCharacterId, profile.selectedCharacter?.characterId ?? null)
    : false

  useEffect(() => {
    let cancelled = false

    async function loadProfile() {
      setLoading(true)
      setLoadError('')
      setCharacterError('')

      if (isProfilePreviewMode()) {
        setProfile(previewProfile)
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
        setLoadError(getErrorMessage(profileResult.reason, '프로필을 불러오지 못했습니다.'))
        setLoading(false)
        return
      }

      const nextProfile = profileResult.value
      const nextCharacters = charactersResult.status === 'fulfilled'
        ? charactersResult.value.characters
        : []

      if (charactersResult.status === 'rejected') {
        setCharacterError('캐릭터 목록을 불러오지 못했습니다. 현재 캐릭터만 표시합니다.')
      }

      setProfile(nextProfile)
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

    if (!hasChanges) {
      setSuccessMessage('변경된 캐릭터가 없습니다.')
      return
    }

    const requestBody = {
      selectedCharacterId: normalizeSelectedCharacterId(selectedCharacterId),
    }

    setSaving(true)

    if (isProfilePreviewMode()) {
      const previewSelectedCharacter = visibleCharacters.find(
        (character) => character.characterId === requestBody.selectedCharacterId,
      ) ?? null
      setProfile({
        ...profile,
        selectedCharacter: previewSelectedCharacter,
      })
      setSuccessMessage('미리보기에서도 캐릭터 선택이 반영되었습니다.')
      setSaving(false)
      return
    }

    try {
      const updatedProfile = await updateMyProfile(requestBody)
      const nextProfile = {
        ...profile,
        selectedCharacter: updatedProfile.selectedCharacter,
      }

      setProfile(nextProfile)
      setSelectedCharacterId(nextProfile.selectedCharacter?.characterId ?? null)
      setSuccessMessage('프로필 캐릭터를 변경했습니다.')
      void refreshSession({ force: true })
    } catch (error) {
      setFormError(getErrorMessage(error, '프로필을 저장하지 못했습니다.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <ProfileStatusPanel title="프로필 로딩 중" message="놀이터 친구 정보를 불러오고 있습니다.." />
  }

  if (loadError || !profile) {
    return <ProfileStatusPanel title="프로필 오류" message={loadError || '프로필을 찾지 못했습니다.'} isError />
  }

  return (
    <section className="profile-shell modal-9slice">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">내 프로필</div>
        <div className="lh-right" />
      </div>

      <ProfileHeroPanel profile={profile} selectedCharacter={selectedCharacter} />

      <form className="profile-form-panel" onSubmit={handleSubmit}>
        <fieldset className="profile-character-fieldset">
          <legend>함께할 캐릭터</legend>
          {characterError && <p className="profile-inline-note">{characterError}</p>}
          <div className="profile-character-grid">
            <button
              type="button"
              className={`profile-character-card ${selectedCharacterId === null ? 'selected' : ''}`}
              onClick={() => setSelectedCharacterId(null)}
              disabled={saving}
            >
              <span className="profile-character-empty">?</span>
              <strong>캐릭터 없이 둘러보기</strong>
              <small>선택 캐릭터를 비웁니다</small>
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
            {saving ? '저장 중..' : '캐릭터 저장'}
          </button>
        </div>
      </form>
    </section>
  )
}
