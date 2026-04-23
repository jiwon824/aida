import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, signup } from '@/api/auth'
import { useAuth } from '@/hooks/useAuth'

type SignupForm = {
  loginId: string
  nickname: string
  password: string
  passwordConfirm: string
}

const initialForm: SignupForm = {
  loginId: '',
  nickname: '',
  password: '',
  passwordConfirm: '',
}

export default function SignupPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    if (!form.loginId || !form.nickname || !form.password || !form.passwordConfirm) {
      setError('모든 항목을 입력해 주세요.')
      return
    }

    if (form.password !== form.passwordConfirm) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }
    if (form.password.length < 8) {
      setError('비밀번호는 8자 이상이어야 합니다.')
      return
    }

    setIsLoading(true)

    try {
      await signup(form)
      await login(form.loginId, form.password)
      navigate('/home')
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : '서버 오류가 발생했습니다.',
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
          name="loginId"
          placeholder="아이디 (영문/숫자)"
          value={form.loginId}
          onChange={handleChange}
          autoComplete="username"
          disabled={isLoading}
        />

        <input
          className="pixel-input"
          type="text"
          name="nickname"
          placeholder="닉네임(게임 속 이름)"
          value={form.nickname}
          onChange={handleChange}
          disabled={isLoading}
        />

        <input
          className="pixel-input"
          type="password"
          name="password"
          placeholder="비밀번호 (8자 이상)"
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

        {error && <p className="login-error">{error}</p>}

        <button className="btn-confirm login-submit" type="submit" disabled={isLoading}>
          <span className="ui-icon ui-confirm" aria-hidden="true" />
          {isLoading ? '가입 중...' : '가입하기'}
        </button>

        <Link to="/login" className="btn-cancel">
          <span className="ui-icon ui-arrow-left" aria-hidden="true" /> 로그인으로 돌아가기
        </Link>
      </form>
    </section>
  )
}
