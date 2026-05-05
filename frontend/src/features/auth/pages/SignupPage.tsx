import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { ApiError, signup } from '@/api/auth'
import { fetchLearningScenarioProgress } from '@/api/learningScenarios'
import { fetchCharacters, type CharacterSummary } from '@/api/user'
import {
  getAuthNicknameValidationMessage,
  getPinValidationMessage,
} from '@/features/auth/utils/authForm'
import { resolvePostLoginDestination } from '@/features/auth/utils/postLoginDestination'
import {
  createVisibleCharacters,
  normalizeSelectedCharacterId,
  resolveCharacterImageSrc,
} from '@/features/profile/utils/profileForm'
import { useAuth } from '@/hooks/useAuth'

type SignupForm = {
  nickname: string
  password: string
  passwordConfirm: string
}

const initialForm: SignupForm = {
  nickname: '',
  password: '',
  passwordConfirm: '',
}

export default function SignupPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [characters, setCharacters] = useState<CharacterSummary[]>([])
  const [selectedCharacterId, setSelectedCharacterId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [characterError, setCharacterError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const visibleCharacters = useMemo(() => createVisibleCharacters(characters, null), [characters])

  useEffect(() => {
    let cancelled = false

    async function loadCharacters() {
      try {
        const response = await fetchCharacters()
        if (!cancelled) {
          setCharacters(response.characters)
        }
      } catch {
        if (!cancelled) {
          setCharacterError('캐릭터 목록을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.')
        }
      }
    }

    void loadCharacters()

    return () => {
      cancelled = true
    }
  }, [])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!form.nickname || !form.password || !form.passwordConfirm) {
      setError('모든 항목을 입력해주세요.')
      return
    }

    const nicknameMessage = getAuthNicknameValidationMessage(form.nickname)
    if (nicknameMessage) {
      setError(nicknameMessage)
      return
    }

    const pinMessage = getPinValidationMessage(form.password)
    if (pinMessage) {
      setError(pinMessage)
      return
    }

    if (form.password !== form.passwordConfirm) {
      setError('비밀번호 확인이 일치하지 않습니다.')
      return
    }

    if (selectedCharacterId === null) {
      setError('캐릭터를 선택해주세요.')
      return
    }

    setIsLoading(true)

    try {
      await signup({
        nickname: form.nickname.trim(),
        password: form.password,
        passwordConfirm: form.passwordConfirm,
        selectedCharacterId,
      })

      try {
        await login(form.nickname.trim(), form.password)
        const nextPath = await resolvePostLoginDestination(location.state, fetchLearningScenarioProgress)
        navigate(nextPath, { replace: true })
      } catch {
        navigate('/login', {
          replace: true,
          state: {
            signupMessage: '회원가입은 완료되었습니다. 다시 로그인해주세요.',
          },
        })
      }
    } catch (error) {
      setError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : '회원가입을 완료하지 못했습니다.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="modal-9slice signup-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">회원가입</div>
        <div className="lh-right" />
      </div>

      <div className="signup-left">
        <h2>
          새로운 농장으로
          <br />
          이사 오세요!
        </h2>
      </div>

      <form className="signup-right" onSubmit={handleSubmit}>
        <input
          className="pixel-input"
          type="text"
          name="nickname"
          placeholder="닉네임"
          value={form.nickname}
          onChange={handleChange}
          autoComplete="username"
          disabled={isLoading}
        />

        <input
          className="pixel-input"
          type="password"
          name="password"
          placeholder="숫자 4자리 비밀번호"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          disabled={isLoading}
        />

        <input
          className="pixel-input"
          type="password"
          name="passwordConfirm"
          placeholder="비밀번호 확인"
          value={form.passwordConfirm}
          onChange={handleChange}
          autoComplete="new-password"
          disabled={isLoading}
        />

        <fieldset className="profile-character-fieldset signup-character-fieldset">
          <legend>가입할 캐릭터를 골라주세요</legend>
          {characterError && <p className="profile-inline-note">{characterError}</p>}
          <div className="profile-character-grid">
            {visibleCharacters.map((character) => (
              <button
                key={character.characterId}
                type="button"
                className={`profile-character-card ${selectedCharacterId === character.characterId ? 'selected' : ''}`}
                onClick={() => setSelectedCharacterId(normalizeSelectedCharacterId(character.characterId))}
                disabled={isLoading}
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
                {/* {character.description && <small>{character.description}</small>} */}
              </button>
            ))}
          </div>
        </fieldset>

        {error && <p className="login-error">{error}</p>}

        <button className="btn-confirm login-submit" type="submit" disabled={isLoading}>
          <span className="ui-icon ui-confirm" aria-hidden="true" />
          {isLoading ? '가입 중..' : '가입하기'}
        </button>

        <Link to="/login" className="btn-cancel">
          <span className="ui-icon ui-arrow-left" aria-hidden="true" /> 로그인하러 가기
        </Link>
      </form>
    </section>
  )
}
