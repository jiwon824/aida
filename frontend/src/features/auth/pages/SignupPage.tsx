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
    <section className="modal-9slice signup-layout">
      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">회원가입</div>
        <div className="lh-right" />
      </div>

      <div className="signup-left">
        <h2>
          새로운 농부님,
          <br />
          어서 오세요!
        </h2>
      </div>

      <form className="signup-right" onSubmit={handleSubmit}>
        <input className="pixel-input" type="text" name="username"
          placeholder="아이디 (영문/숫자)" value={form.username}
          onChange={handleChange} autoComplete="username" disabled={isLoading} />

        <input className="pixel-input" type="text" name="nickname"
          placeholder="닉네임 (게임 내 이름)" value={form.nickname}
          onChange={handleChange} disabled={isLoading} />

        <input className="pixel-input" type="password" name="password"
          placeholder="비밀번호 (4자 이상)" value={form.password}
          onChange={handleChange} autoComplete="new-password" disabled={isLoading} />

        <input className="pixel-input" type="password" name="passwordConfirm"
          placeholder="비밀번호 확인" value={form.passwordConfirm}
          onChange={handleChange} autoComplete="new-password" disabled={isLoading} />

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
