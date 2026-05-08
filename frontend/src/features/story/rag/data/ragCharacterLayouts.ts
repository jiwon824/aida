import { isOfficeAiFailureScene, isOfficeAiHoldingBookScene } from '../../data/ragStory'
import type { RagStoryCharacterPlacement, StoryScene } from '../../types'

export type RagViewport = 'desktop' | 'tablet' | 'mobile'

type CharacterLayout = Pick<RagStoryCharacterPlacement, 'x' | 'y' | 'width' | 'zIndex'>
type CharacterLayoutMap = Record<RagViewport, CharacterLayout>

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
const CAPPY_GIVING_A_LETTER_SCENE_IDS = new Set(['S213'])
const GUIDE_AI_ANIMATED_START = 191
const GUIDE_AI_ANIMATED_END = 219
const PLAYER_ANIMATED_START = 191
const PLAYER_ANIMATED_END = 219

const HOHO_LAYOUTS: CharacterLayoutMap = {
  desktop: { x: '20%', y: '17%', width: '13.5%', zIndex: 3 },
  tablet: { x: '21%', y: '24%', width: '10.08%', zIndex: 3 },
  mobile: { x: '21%', y: '24%', width: '11.34%', zIndex: 3 },
}

const OFFICE_AI_LAYOUTS: CharacterLayoutMap = {
  desktop: { x: '35%', y: '32%', width: '10%', zIndex: 3 },
  tablet: { x: '63%', y: '32%', width: '10%', zIndex: 3 },
  mobile: { x: '73%', y: '32%', width: '10%', zIndex: 3 },
}

const GUIDE_AI_LAYOUTS: CharacterLayoutMap = {
  desktop: { x: '60%', y: '30%', width: '10.8%', zIndex: 2 },
  tablet: { x: '63%', y: '15%', width: '13.2%', zIndex: 2 },
  mobile: { x: '64%', y: '14%', width: '15%', zIndex: 2 },
}

const PLAYER_LAYOUTS: CharacterLayoutMap = {
  desktop: { x: '65%', y: '24%', width: '11.6%', zIndex: 2 },
  tablet: { x: '68%', y: '9%', width: '14%', zIndex: 2 },
  mobile: { x: '69%', y: '8%', width: '16%', zIndex: 2 },
}

const CAPPY_LAYOUTS: CharacterLayoutMap = {
  desktop: { x: '46%', y: '18%', width: '14%', zIndex: 3 },
  tablet: { x: '46%', y: '18%', width: '14%', zIndex: 3 },
  mobile: { x: '46%', y: '18%', width: '14%', zIndex: 3 },
}

/**
 * 스토리 씬 식별자에서 숫자 구간만 꺼내 장면 범위 비교에 사용한다.
 */
function getSceneNumber(scene: StoryScene) {
  const sceneSourceId = scene.sourceId ?? scene.id
  if (!sceneSourceId.startsWith('S')) return null
  return Number(sceneSourceId.slice(1))
}

/**
 * 현재 뷰포트 너비를 RAG 스토리 전용 반응형 구간으로 변환한다.
 */
export function getRagViewport(width: number): RagViewport {
  if (width <= 720) return 'mobile'
  if (width <= 1024) return 'tablet'
  return 'desktop'
}

/**
 * 캐릭터 배치 프리셋을 실제 렌더링용 배치 객체로 변환한다.
 */
function createPlacement(
  id: RagStoryCharacterPlacement['id'],
  spriteKey: RagStoryCharacterPlacement['spriteKey'],
  layout: CharacterLayout,
  animation: RagStoryCharacterPlacement['animation'] = 'idle',
): RagStoryCharacterPlacement {
  return {
    id,
    spriteKey,
    animation,
    x: layout.x,
    y: layout.y,
    width: layout.width,
    zIndex: layout.zIndex,
  }
}

export function getRagCappyPlacement(viewport: RagViewport): RagStoryCharacterPlacement {
  return createPlacement('cappy', 'cappy_delivery_idle', CAPPY_LAYOUTS[viewport])
}

function isGuideAiAnimatedScene(sceneNumber: number | null) {
  return sceneNumber !== null
    && sceneNumber >= GUIDE_AI_ANIMATED_START
    && sceneNumber <= GUIDE_AI_ANIMATED_END
}

function isPlayerAnimatedScene(sceneNumber: number | null) {
  return sceneNumber !== null
    && sceneNumber >= PLAYER_ANIMATED_START
    && sceneNumber <= PLAYER_ANIMATED_END
}

/**
 * 장면과 뷰포트에 맞는 기본 등장 캐릭터를 만든다.
 */
function getBaseCharacters(viewport: RagViewport): RagStoryCharacterPlacement[] {
  return [
    createPlacement('hoho', 'hoho_idle', HOHO_LAYOUTS[viewport]),
    createPlacement('office-ai', 'community_center_bot_idle', OFFICE_AI_LAYOUTS[viewport]),
  ]
}

/**
 * S191~S218 구간에서만 함께 노출되는 주변 캐릭터 배치를 반환한다.
 */
function getAmbientCharacters(sceneNumber: number | null, viewport: RagViewport): RagStoryCharacterPlacement[] {
  if (sceneNumber === null) return [
    createPlacement(
      'guide-ai',
      'guide_ai_animated_idle',
      GUIDE_AI_LAYOUTS[viewport],
    ),
    createPlacement('player', 'player_idle', PLAYER_LAYOUTS[viewport]),
  ]

  if (sceneNumber < 191 || sceneNumber > 219) return []

  return [
    createPlacement(
      'guide-ai',
      isGuideAiAnimatedScene(sceneNumber) ? 'guide_ai_animated_idle' : 'guide_ai_idle',
      GUIDE_AI_LAYOUTS[viewport],
    ),
    createPlacement(
      'player',
      isPlayerAnimatedScene(sceneNumber) ? 'player_animated_idle' : 'player_idle',
      PLAYER_LAYOUTS[viewport],
    ),
  ]
}

/**
 * 배달, 전달, 엔딩 단계에서만 필요한 캐피 배치를 반환한다.
 */
function getCappyCharacters(phase: string, viewport: RagViewport): RagStoryCharacterPlacement[] {
  if (phase !== 'delivery' && phase !== 'handoff' && phase !== 'ending') return []

  return [getRagCappyPlacement(viewport)]
}

/**
 * 장면 번호, 뷰포트, 스프라이트 상태 규칙을 합쳐 최종 캐릭터 배치를 계산한다.
 * 배치의 단일 소스 오브 트루스를 이 함수에 두어 CSS 오버라이드를 없애는 목적이다.
 */
export function resolveRagStoryVisualCharacters(
  scene: StoryScene,
  viewport: RagViewport = 'desktop',
): RagStoryCharacterPlacement[] {
  const sceneSourceId = scene.sourceId ?? scene.id
  const sceneNumber = getSceneNumber(scene)
  const phase =
    scene.id === 'rag-handoff'
      ? 'handoff'
      : sceneNumber && sceneNumber >= 245
        ? 'ending'
        : sceneNumber && sceneNumber >= 212
          ? 'delivery'
          : sceneNumber && sceneNumber >= 196
            ? 'guess'
            : 'intro'

  const baseCharacters = scene.visualCharacters ?? getBaseCharacters(viewport)
  const resolvedCharacters = baseCharacters.map<RagStoryCharacterPlacement>((character) =>
    character.id === 'office-ai' && isOfficeAiFailureScene(sceneSourceId)
      ? { ...character, spriteKey: 'community_center_bot_failure' }
      : character.id === 'office-ai' && isOfficeAiHoldingBookScene(sceneSourceId)
        ? {
          ...character,
          spriteKey: 'community_center_bot_holding_book_idle',
          width: '12.5%',
        }
        : character.id === 'hoho' && HOHO_STARTLE_SOURCE_IDS.has(sceneSourceId)
          ? { ...character, spriteKey: 'hoho_startle' }
          : character.id === 'hoho' && HOHO_PLAIN_IDLE_SCENE_IDS.has(sceneSourceId)
            ? { ...character, spriteKey: 'hoho_plain_idle', x: viewport === 'desktop' ? '19.5%' : character.x }
            : character,
  )

  return [
    ...resolvedCharacters,
    ...getAmbientCharacters(sceneNumber, viewport),
    ...getCappyCharacters(phase, viewport),
  ].map((character) =>
    character.id === 'cappy' && CAPPY_GIVING_A_LETTER_SCENE_IDS.has(sceneSourceId)
      ? {
        ...character,
        spriteKey: 'cappy_giving_a_letter',
        width: '16.5%',
        x: '43%',
      }
      : character,
  )
}
