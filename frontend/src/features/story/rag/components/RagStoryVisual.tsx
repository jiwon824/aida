import communityCenterInsideBgSrc from '@/assets/images/story/rag/community_center_bg_bigger.webp'
import { useEffect, useState } from 'react'

import { getRagViewport, resolveRagStoryVisualCharacters, type RagViewport } from '../data/ragCharacterLayouts'
import {
  getRagCappyTransitionTargetPlacement,
  isRagCappyTransitionActive,
  RAG_S210_TO_S212_TRANSITION_MS,
  type RagCappyTransitionState,
} from '../utils/ragStoryTransition'
import type { StoryScene } from '../../types'
import RagStoryCharacterSprite from './RagStoryCharacterSprite'

/**
 * 스토리 씬 식별자에서 숫자 구간만 추출해 단계 판정에 사용한다.
 */
function getSceneNumber(scene: StoryScene) {
  const sceneSourceId = scene.sourceId ?? scene.id
  if (!sceneSourceId.startsWith('S')) return null
  return Number(sceneSourceId.slice(1))
}

/**
 * SSR 환경에서는 기본 데스크톱 배치를 사용하고,
 * 브라우저에서는 현재 화면 너비를 기준으로 초기 뷰포트를 계산한다.
 */
function getInitialViewport(): RagViewport {
  if (typeof window === 'undefined') return 'desktop'
  return getRagViewport(window.innerWidth)
}

/**
 * 브라우저 리사이즈에 따라 RAG 스토리 뷰포트 구간을 동기화한다.
 * 캐릭터 위치와 크기는 CSS가 아니라 TS resolver가 다시 계산한다.
 */
function useRagViewport(): RagViewport {
  const [viewport, setViewport] = useState<RagViewport>(getInitialViewport)

  useEffect(() => {
    const handleResize = () => {
      setViewport(getRagViewport(window.innerWidth))
    }

    handleResize()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return viewport
}

/**
 * RAG 스토리 시각 레이어를 렌더링한다.
 * 캐릭터 배치는 viewport 기반 resolver가 계산하고, 이 컴포넌트는 그 결과를 배치만 한다.
 */
export default function RagStoryVisual({
  scene,
  cappyTransition = { active: false, transitionSceneId: null, targetSceneId: null },
  selectedCharacterId = null,
}: {
  scene: StoryScene
  cappyTransition?: RagCappyTransitionState
  selectedCharacterId?: number | null
}) {
  const viewport = useRagViewport()
  const sceneNumber = getSceneNumber(scene)
  const phase =
    sceneNumber && sceneNumber >= 245
      ? 'ending'
      : sceneNumber && sceneNumber >= 212
        ? 'delivery'
        : sceneNumber && sceneNumber >= 196
          ? 'guess'
          : 'intro'
  const visualCharacters = resolveRagStoryVisualCharacters(scene, viewport)
  const showCappyTransition = isRagCappyTransitionActive(cappyTransition)
  const cappyTransitionTarget = getRagCappyTransitionTargetPlacement(viewport)

  const isIntroOpeningScene = scene.id === 'rag-s191'
  const isOfficeAiBookFocusScene = scene.id === 'rag-s197'

  return (
    <div
      className={`rag-story-visual rag-story-visual-${phase}${
        isIntroOpeningScene ? ' rag-story-visual-intro-opening' : ''
      }${
        isOfficeAiBookFocusScene ? ' rag-story-visual-office-ai-book-focus' : ''
      }`}
    >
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
          selectedCharacterId={selectedCharacterId}
        />
      ))}
      {showCappyTransition ? (
        <div className="rag-story-cappy-transition-layer" aria-hidden="true">
          <div
            className="rag-story-cappy-transition-anchor"
            style={{
              left: cappyTransitionTarget.x,
              bottom: cappyTransitionTarget.y,
              width: cappyTransitionTarget.width,
              zIndex: (cappyTransitionTarget.zIndex ?? 3) + 1,
              animationDuration: `${RAG_S210_TO_S212_TRANSITION_MS}ms`,
            }}
          >
            <RagStoryCharacterSprite
              character={{
                ...cappyTransitionTarget,
                id: 'cappy-transition',
                spriteKey: 'cappy_delivery_run',
                animation: 'run',
              }}
              className="rag-story-cappy-transition-sprite"
              selectedCharacterId={selectedCharacterId}
            />
          </div>
        </div>
      ) : null}
      {phase === 'ending' ? (
        <div className="rag-story-evidence-glow" aria-hidden="true">
          근거 확인
        </div>
      ) : null}
    </div>
  )
}
