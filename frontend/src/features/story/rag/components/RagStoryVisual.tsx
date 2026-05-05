import communityCenterInsideBgSrc from '@/assets/images/story/rag/community_center_bg_inside_bigger.png'
import communityCenterBotSrc from '@/assets/sprites/characters/bot/rag/community_center_bot_pixel_obj1.png'
import cappyDeliveryLeftSrc from '@/assets/sprites/story/rag/cappy-delivery-left.png'
import hohoHoldingBookIdleSrc from '@/assets/sprites/story/rag/hoho_holding_book_idle.png'
import type { StoryScene } from '../../types'

function getSceneNumber(scene: StoryScene) {
  if (!scene.sourceId?.startsWith('S')) return null
  return Number(scene.sourceId.slice(1))
}

export default function RagStoryVisual({ scene }: { scene: StoryScene }) {
  const sceneNumber = getSceneNumber(scene)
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
      <div
        className="rag-story-background"
        aria-hidden="true"
        style={{ backgroundImage: `url(${communityCenterInsideBgSrc})` }}
      />
      <div className="rag-story-wall" />
      <div className="rag-story-floor" />
      <div className="rag-story-desk" />
      <div className="rag-story-ai" aria-hidden="true">
        <img className="rag-story-ai-image" src={communityCenterBotSrc} alt="" />
      </div>
      <div className="rag-story-hoho" aria-hidden="true">
        <img className="rag-story-hoho-image" src={hohoHoldingBookIdleSrc} alt="" />
      </div>
      {phase === 'delivery' || phase === 'handoff' || phase === 'ending' ? (
        <div className="rag-story-cappy" aria-hidden="true">
          <img className="rag-story-cappy-image" src={cappyDeliveryLeftSrc} alt="" />
        </div>
      ) : null}
      {phase === 'guess' ? <div className="rag-story-bubble">?</div> : null}
      {phase === 'handoff' ? (
        <div className="rag-story-card-row" aria-hidden="true">
          <div className="rag-story-card resident">주민 카드</div>
          <div className="rag-story-card rumor">소문 카드</div>
          <div className="rag-story-card blank">빈 카드</div>
        </div>
      ) : null}
      {phase === 'ending' ? (
        <div className="rag-story-evidence-glow" aria-hidden="true">
          근거 보기
        </div>
      ) : null}
    </div>
  )
}
