import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'

export default function LoginPage() {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // TODO: 로그인 API 연동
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
        />
        <input
          className="pixel-input"
          type="password"
          name="password"
          placeholder="비밀번호 입력"
          autoComplete="current-password"
        />
        <button className="btn-confirm login-submit" type="submit">
          <span className="ui-icon ui-confirm" aria-hidden="true" /> 로그인 하기
        </button>
        <Link to="/signup" className="btn-cancel">
          <span className="ui-icon ui-arrow-right" aria-hidden="true" /> 회원가입으로 이동
        </Link>
      </form>
    </section>
  )
}
