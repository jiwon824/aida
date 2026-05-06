import communityCenterInsideBgSrc from '@/assets/images/story/rag/community_center_bg_inside_bigger.webp'
import communityCenterBotSrc from '@/assets/sprites/characters/bot/rag/community_center_bot_pixel_obj1.webp'

import type { RagStoryCharacterPlacement, StoryScene } from '../../types'
import RagStoryCharacterSprite from './RagStoryCharacterSprite'

function getSceneNumber(scene: StoryScene) {
  if (!scene.sourceId?.startsWith('S')) return null
  return Number(scene.sourceId.slice(1))
}

const DEFAULT_RAG_CHARACTERS: RagStoryCharacterPlacement[] = [
  {
    id: 'hoho',
    spriteKey: 'hoho_idle',
    animation: 'idle',
    x: '25%',
    y: '25%',
    width: '9.8%',
    zIndex: 3,
  },
]

function getCappyCharactersForPhase(phase: string): RagStoryCharacterPlacement[] {
  if (phase !== 'delivery' && phase !== 'handoff' && phase !== 'ending') return []

  return [
    {
      id: 'cappy',
      spriteKey: 'cappy_delivery_idle',
      animation: 'idle',
      x: '46%',
      y: '18%',
      width: '14%',
      zIndex: 3,
    },
  ]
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
  const baseCharacters = scene.visualCharacters ?? DEFAULT_RAG_CHARACTERS
  const visualCharacters = [...baseCharacters, ...getCappyCharactersForPhase(phase)]

  return (
    <div className={`rag-story-visual rag-story-visual-${phase}`}>
      <div
        className="rag-story-background"
        aria-hidden="true"
        style={{ backgroundImage: `url(${communityCenterInsideBgSrc})` }}
      />
      <div className="rag-story-wall" />
      <div className="rag-story-floor" />
      <div className="rag-story-ai" aria-hidden="true">
        <img className="rag-story-ai-image" src={communityCenterBotSrc} alt="" />
      </div>
      {visualCharacters.map((character) => (
        <RagStoryCharacterSprite key={character.id} character={character} className={`rag-story-${character.id}`} />
      ))}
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
          증거 확인
        </div>
      ) : null}
    </div>
  )
}
