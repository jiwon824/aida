import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function LandingPage() {
  const { user, loading } = useAuth()

  if (!loading && user) {
    return <Navigate to="/home" replace />
  }

  return (
    <section className="modal-9slice landing-layout">
      <span className="landing-deco deco-bird deco-bird-1" aria-hidden="true" />
      <span className="landing-deco deco-bird deco-bird-2" aria-hidden="true" />
      <span className="landing-deco deco-sheep" aria-hidden="true" />
      <span className="landing-deco deco-cat" aria-hidden="true" />

      <div className="label-header">
        <div className="lh-left" />
        <div className="lh-mid">에이~아이다</div>
        <div className="lh-right" />
      </div>

      <div className="landing-intro">
        <h1 className="landing-title">AI도 틀려요!</h1>
        <p className="landing-lead">
          AI는 만능 컴퓨터가 아니에요.
          <br />
          어떻게 가르치고 어떻게 묻느냐에 따라 답이 달라지는 <strong>도구</strong>예요.
          <br />
          직접 체험하며 AI의 속을 들여다봐요.
        </p>
      </div>

      <Link to="/login" className="btn-confirm amber landing-cta">
        <span className="ui-icon ui-arrow-right" aria-hidden="true" /> 지금 시작하기
      </Link>
    </section>
  )
}
