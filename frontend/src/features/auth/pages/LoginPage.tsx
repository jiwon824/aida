import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { ApiError } from '@/api/auth'
import {
  getAuthNicknameValidationMessage,
  getPinValidationMessage,
  getPostSignupLoginMessage,
} from '@/features/auth/utils/authForm'
import { useAuth } from '@/hooks/useAuth'

function getNextPath(state: unknown) {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'object' &&
    state.from !== null &&
    'pathname' in state.from &&
    typeof state.from.pathname === 'string'
  ) {
    return state.from.pathname
  }

  return '/home'
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, loginAsDevUser } = useAuth()

  const nextPath = getNextPath(location.state)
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

  const handleDevLogin = () => {
    loginAsDevUser()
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
        <h2>
          AI 학습 여정을
          <br />
          다시 이어서 시작해요.
        </h2>
      </div>

      <form className="login-right" onSubmit={handleSubmit}>
        {signupMessage && <p className="login-success">{signupMessage}</p>}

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
        <input
          className="pixel-input"
          type="password"
          name="password"
          placeholder="숫자 4자리 비밀번호"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={submitting}
        />

        {error && <p className="login-error">{error}</p>}

        <button className="btn-confirm login-submit" type="submit" disabled={submitting}>
          <span className="ui-icon ui-confirm" aria-hidden="true" />
          {submitting ? '로그인 중...' : '로그인'}
        </button>

        <button className="btn-confirm amber login-submit" type="button" onClick={handleDevLogin}>
          임시 로그인
        </button>

        <Link to="/signup" className="btn-cancel">
          <span className="ui-icon ui-arrow-right" aria-hidden="true" /> 회원가입
        </Link>
      </form>
    </section>
  )
}
