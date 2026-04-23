import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { ApiError } from '@/api/auth'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const nextPath =
    typeof location.state === 'object' &&
    location.state !== null &&
    'from' in location.state &&
    typeof location.state.from === 'object' &&
    location.state.from !== null &&
    'pathname' in location.state.from &&
    typeof location.state.from.pathname === 'string'
      ? location.state.from.pathname
      : '/home'

  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    setError(null)
    setSubmitting(true)
    try {
      await login(loginId, password)
      navigate(nextPath, { replace: true })
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : '로그인 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="modal-9slice login-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">농장 로그인</div>
        <div className="lh-right" />
      </div>

      <div className="login-left">
        <h2>
          AI 농장에
          <br />
          오신 것을 환영해요!
        </h2>
      </div>

      <form className="login-right" onSubmit={handleSubmit}>
        <input
          className="pixel-input"
          type="text"
          name="username"
          placeholder="아이디 입력"
          autoComplete="username"
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          disabled={submitting}
        />
        <input
          className="pixel-input"
          type="password"
          name="password"
          placeholder="비밀번호 입력"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={submitting}
        />
        {error && <p className="login-error">{error}</p>}
        <button className="btn-confirm login-submit" type="submit" disabled={submitting}>
          <span className="ui-icon ui-confirm" aria-hidden="true" />
          {submitting ? '로그인 중...' : '로그인 하기'}
        </button>
        <Link to="/signup" className="btn-cancel">
          <span className="ui-icon ui-arrow-right" aria-hidden="true" /> 회원가입으로 이동
        </Link>
      </form>
    </section>
  )
}
