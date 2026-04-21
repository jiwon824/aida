import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    username: '',
    nickname: '',
    password: '',
    passwordConfirm: '',
  })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!form.username || !form.nickname || !form.password) {
      setError('모든 항목을 입력해 주세요.')
      return
    }
    if (form.password !== form.passwordConfirm) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }
    if (form.password.length < 4) {
      setError('비밀번호는 4자 이상이어야 합니다.')
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          username: form.username,
          nickname: form.nickname,
          password: form.password,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.message ?? '회원가입에 실패했습니다.')
      }
      navigate('/login')
    } catch (err) {
      setError(err instanceof Error ? err.message : '서버 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="app-main">
      <form className="modal-9slice auth-layout" onSubmit={handleSubmit}>
        <div className="label-header">
          <div className="lh-left" />
          <div className="lh-mid">회원가입</div>
          <div className="lh-right" />
        </div>

        <div className="auth-form-inner">
          <label className="auth-label">
            아이디
            <input className="auth-input" type="text" name="username"
              placeholder="영문/숫자" value={form.username}
              onChange={handleChange} autoComplete="username" />
          </label>

          <label className="auth-label">
            닉네임
            <input className="auth-input" type="text" name="nickname"
              placeholder="게임 내 이름" value={form.nickname}
              onChange={handleChange} />
          </label>

          <label className="auth-label">
            비밀번호
            <input className="auth-input" type="password" name="password"
              placeholder="4자 이상" value={form.password}
              onChange={handleChange} autoComplete="new-password" />
          </label>

          <label className="auth-label">
            비밀번호 확인
            <input className="auth-input" type="password" name="passwordConfirm"
              placeholder="다시 입력" value={form.passwordConfirm}
              onChange={handleChange} autoComplete="new-password" />
          </label>

          <div className="auth-actions">
            {error && <p className="auth-error">{error}</p>}
            <button className="auth-btn" type="submit" disabled={isLoading}>
              {isLoading ? '가입 중...' : '가입하기'}
            </button>
            <p className="auth-link">
              이미 계정이 있으신가요? <Link to="/login">로그인</Link>
            </p>
          </div>
        </div>
      </form>
    </section>
  )
}
