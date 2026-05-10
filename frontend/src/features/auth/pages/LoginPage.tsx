import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { fetchLearningScenarioProgress } from '@/api/learningScenarios'
import { ApiError } from '@/api/auth'
import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.padded.webp'
import {
  getAuthNicknameValidationMessage,
  getPinValidationMessage,
  getPostSignupLoginMessage,
} from '@/features/auth/utils/authForm'
import { resolvePostLoginDestination } from '@/features/auth/utils/postLoginDestination'
import { useAuth } from '@/hooks/useAuth'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, loginAsDevUser } = useAuth()

  const signupMessage = getPostSignupLoginMessage(location.state)

  const [nickname, setNickname] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    setError(null)

    const nicknameMessage = getAuthNicknameValidationMessage(nickname)
    if (nicknameMessage) {
      setError(nicknameMessage)
      return
    }

    const pinMessage = getPinValidationMessage(password)
    if (pinMessage) {
      setError(pinMessage)
      return
    }

    setSubmitting(true)

    try {
      await login(nickname.trim(), password)
      const nextPath = await resolvePostLoginDestination(location.state, fetchLearningScenarioProgress)
      navigate(nextPath, { replace: true })
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : '로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDevLogin = async () => {
    loginAsDevUser()
    const nextPath = await resolvePostLoginDestination(location.state, fetchLearningScenarioProgress)
    navigate(nextPath, { replace: true })
  }

  return (
    <section className="modal-9slice login-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">로그인</div>
        <div className="lh-right" />
      </div>

      <div className="login-left">
        <div className="login-ai-bubble" aria-label="아이의 로그인 안내">
          <span>아이</span>
          <p>아이다 마을로 가자! AI 학습 여정을 다시 이어서 시작하자.</p>
        </div>
        <img className="login-ai-character" src={aiIdleSrc} alt="아이" draggable="false" />
      </div>

      <form className="login-right" onSubmit={handleSubmit}>
        {signupMessage && <p className="login-success">{signupMessage}</p>}

        <label className="login-field">
          <span>닉네임</span>
          <input
            className="pixel-input"
            type="text"
            name="nickname"
            placeholder="닉네임"
            autoComplete="username"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            disabled={submitting}
          />
        </label>
        <label className="login-field">
          <span>비밀번호</span>
          <input
            className="pixel-input"
            type="password"
            name="password"
            placeholder="숫자 4자리"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={submitting}
          />
        </label>

        {error && <p className="login-error">{error}</p>}

        <button className="btn-confirm login-submit" type="submit" disabled={submitting}>
          <span className="ui-icon ui-confirm" aria-hidden="true" />
          {submitting ? '로그인 중...' : '로그인'}
        </button>

        <button className="login-dev-action" type="button" onClick={handleDevLogin}>
          개발용 임시 로그인
        </button>

        <Link to="/story/onboarding" className="btn-cancel">
          <span className="ui-icon ui-arrow-right" aria-hidden="true" /> 회원가입
        </Link>
      </form>
    </section>
  )
}
