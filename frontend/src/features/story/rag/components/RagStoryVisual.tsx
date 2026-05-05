import communityCenterInsideBgSrc from '@/assets/images/story/rag/community_center_bg_inside_bigger.png'
import communityCenterBotSrc from '@/assets/sprites/characters/bot/rag/community_center_bot_pixel_obj1.png'
import cappyDeliveryLeftSrc from '@/assets/sprites/story/rag/cappy-delivery-left.png'
import hohoHoldingBookIdleSrc from '@/assets/sprites/story/rag/hoho_holding_book_idle.png'
import type { StoryScene } from '../../types'

/**
 * 장면의 원본 번호(`S196` 같은 값)를 숫자로 바꿉니다.
 *
 * 스토리 데이터는 사람이 읽기 쉬운 문자열 ID를 쓰지만,
 * 화면 분기에서는 숫자 비교가 더 편하므로 보조 함수를 둡니다.
 */
function getSceneNumber(scene: StoryScene) {
  if (!scene.sourceId?.startsWith('S')) return null
  return Number(scene.sourceId.slice(1))
}

/**
 * RAG 스토리 장면에 맞는 배경/캐릭터 연출을 렌더링합니다.
 *
 * 이 컴포넌트는 "장면 번호가 어느 구간에 속하는가"를 기준으로
 * 시각 연출 단계를 `phase`로 계산한 뒤,
 * 같은 마크업 구조에 CSS 클래스만 바꿔 적용하는 방식으로 동작합니다.
 *
 * 한글 텍스트가 포함되므로 파일 저장 시 UTF-8 인코딩을 유지해야 합니다.
 */
export default function RagStoryVisual({ scene }: { scene: StoryScene }) {
  const sceneNumber = getSceneNumber(scene)

  /**
   * phase는 현재 장면의 연출 상태를 요약한 값입니다.
   * React에서 이런 "중간 계산값"을 먼저 만들면 JSX 본문이 훨씬 읽기 쉬워집니다.
   */
  const phase =
    scene.id === 'rag-handoff'
      ? 'handoff'
      : sceneNumber && sceneNumber >= 245
        ? 'ending'
        : sceneNumber && sceneNumber >= 209
          ? 'delivery'
          : sceneNumber && sceneNumber >= 196
            ? 'guess'
            : 'intro'

  return (
    <div className={`rag-story-visual rag-story-visual-${phase}`}>
      {/*
        `rag-story-visual-${phase}` 형태의 클래스는
        같은 구조에 단계별 CSS만 다르게 입히기 위한 패턴입니다.
      */}
      <div
        className="rag-story-background"
        aria-hidden="true"
        style={{ backgroundImage: `url(${communityCenterInsideBgSrc})` }}
      />
      {/* 벽/바닥 레이어를 분리해 두면 CSS에서 깊이감과 색을 따로 조절하기 쉽습니다. */}
      <div className="rag-story-wall" />
      <div className="rag-story-floor" />
      {/* 장식용 이미지는 스크린리더가 읽지 않도록 `aria-hidden`과 빈 `alt`를 함께 사용합니다. */}
      <div className="rag-story-ai" aria-hidden="true">
        <img className="rag-story-ai-image" src={communityCenterBotSrc} alt="" />
      </div>
      <div className="rag-story-hoho" aria-hidden="true">
        <img className="rag-story-hoho-image" src={hohoHoldingBookIdleSrc} alt="" />
      </div>
      {/* 배달/인수인계/엔딩 구간에서만 카피 캐릭터를 추가로 배치합니다. */}
      {phase === 'delivery' || phase === 'handoff' || phase === 'ending' ? (
        <div className="rag-story-cappy" aria-hidden="true">
          <img className="rag-story-cappy-image" src={cappyDeliveryLeftSrc} alt="" />
        </div>
      ) : null}
      {/* `guess` 구간의 물음표는 "AI가 추측 중"이라는 상태를 시각적으로 요약합니다. */}
      {phase === 'guess' ? <div className="rag-story-bubble">?</div> : null}
      {/* handoff 장면에서는 실제 RAG 체험으로 넘어가기 전에 카드 종류를 미리 보여줍니다. */}
      {phase === 'handoff' ? (
        <div className="rag-story-card-row" aria-hidden="true">
          <div className="rag-story-card resident">주민 카드</div>
          <div className="rag-story-card rumor">소문 카드</div>
          <div className="rag-story-card blank">빈 카드</div>
        </div>
      ) : null}
      {/* 엔딩 구간의 강조 문구는 "근거 보기" 학습 포인트를 마지막으로 다시 환기합니다. */}
      {phase === 'ending' ? (
        <div className="rag-story-evidence-glow" aria-hidden="true">
          근거 보기
        </div>
      ) : null}
    </div>
  )
}
