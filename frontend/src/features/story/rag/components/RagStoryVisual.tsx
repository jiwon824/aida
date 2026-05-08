import communityCenterInsideBgSrc from '@/assets/images/story/rag/community_center_bg_bigger.webp'

import { isOfficeAiFailureScene, isOfficeAiHoldingBookScene } from '../../data/ragStory'
import type { RagStoryCharacterPlacement, StoryScene } from '../../types'
import RagStoryCharacterSprite from './RagStoryCharacterSprite'

/**
 * 스토리 데이터의 sourceId에서 장면 번호를 추출합니다.
 * 숫자 기준 분기에서만 사용하므로 S 접두사가 없으면 null을 반환합니다.
 */
function getSceneNumber(scene: StoryScene) {
  const sceneSourceId = scene.sourceId ?? scene.id
  if (!sceneSourceId.startsWith('S')) return null
  return Number(sceneSourceId.slice(1))
}

const DEFAULT_RAG_CHARACTERS: RagStoryCharacterPlacement[] = [
  {
    id: 'hoho',
    spriteKey: 'hoho_idle',
    animation: 'idle',
    x: '20%',
    y: '17%',
    width: '15%',
    zIndex: 3,
  },
  {
    id: 'office-ai',
    spriteKey: 'community_center_bot_idle',
    animation: 'idle',
    x: '35%',
    y: '32%',
    width: '10%',
    zIndex: 3,
  },
]
const OFFICE_AI_HOLDING_BOOK_CHARACTER: Partial<RagStoryCharacterPlacement> = {
  spriteKey: 'community_center_bot_holding_book_idle',
  width: '10.7%',
}
const OFFICE_AI_FAILURE_CHARACTER: Partial<RagStoryCharacterPlacement> = {
  spriteKey: 'community_center_bot_failure',
}
const HOHO_PLAIN_IDLE_SCENE_IDS = new Set(['S196', 'S197'])
const HOHO_STARTLE_SOURCE_IDS = new Set([
  'S198',
  'S199',
  'S200',
  'S201',
  'S202',
  'S203',
  'S204',
  'S205',
])
const HOHO_PLAIN_IDLE_CHARACTER: Partial<RagStoryCharacterPlacement> = {
  spriteKey: 'hoho_plain_idle',
  x: '19.5%',
}
const HOHO_STARTLE_CHARACTER: Partial<RagStoryCharacterPlacement> = {
  spriteKey: 'hoho_startle',
}

function getAmbientCharactersForSceneNumber(sceneNumber: number | null): RagStoryCharacterPlacement[] {
  if (!sceneNumber || sceneNumber < 191 || sceneNumber > 218) return []

  return [
    {
      id: 'guide-ai',
      spriteKey: 'guide_ai_idle',
      animation: 'idle',
      x: '60%',
      y: '30%',
      width: '10.8%',
      zIndex: 2,
    },
    {
      id: 'player',
      spriteKey: 'player_idle',
      animation: 'idle',
      x: '72%',
      y: '15%',
      width: '11.6%',
      zIndex: 2,
    },
  ]
}

/**
 * 특정 진행 단계에서만 추가로 노출되는 카피 캐릭터 배치를 반환합니다.
 */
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

/**
 * RAG 스토리 장면 비주얼을 렌더링합니다.
 * 배경 이미지는 별도 요소로 깔고, 벽/바닥 톤은 CSS 오버레이 레이어로 덧씌웁니다.
 */
export default function RagStoryVisual({ scene }: { scene: StoryScene }) {
  const sceneSourceId = scene.sourceId ?? scene.id
  const sceneNumber = getSceneNumber(scene)
  /** sourceId 구간과 특수 scene id를 기준으로 비주얼 단계를 결정합니다. */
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
  const shouldRenderOfficeAiFailure = isOfficeAiFailureScene(sceneSourceId)
  const shouldAnimateOfficeAiWithBook = isOfficeAiHoldingBookScene(sceneSourceId)
  const shouldRenderHohoStartle = HOHO_STARTLE_SOURCE_IDS.has(sceneSourceId)
  const shouldRenderHohoPlainIdle = HOHO_PLAIN_IDLE_SCENE_IDS.has(sceneSourceId)
  const resolvedCharacters = baseCharacters.map((character) =>
    character.id === 'office-ai' && shouldRenderOfficeAiFailure
      ? { ...character, ...OFFICE_AI_FAILURE_CHARACTER }
      : character.id === 'office-ai' && shouldAnimateOfficeAiWithBook
        ? { ...character, ...OFFICE_AI_HOLDING_BOOK_CHARACTER }
        : character.id === 'hoho' && shouldRenderHohoStartle
          ? { ...character, ...HOHO_STARTLE_CHARACTER }
          : character.id === 'hoho' && shouldRenderHohoPlainIdle
            ? { ...character, ...HOHO_PLAIN_IDLE_CHARACTER }
            : character,
  )
  const visualCharacters = [
    ...resolvedCharacters,
    ...getAmbientCharactersForSceneNumber(sceneNumber),
    ...getCappyCharactersForPhase(phase),
  ]

  return (
    <div className={`rag-story-visual rag-story-visual-${phase}`}>
      <div
        className="rag-story-background"
        aria-hidden="true"
        style={{ backgroundImage: `url(${communityCenterInsideBgSrc})` }}
      />
      {visualCharacters.map((character) => (
        <RagStoryCharacterSprite
          key={character.id}
          character={character}
          className={character.id === 'office-ai' ? 'rag-story-ai' : `rag-story-${character.id}`}
        />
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
