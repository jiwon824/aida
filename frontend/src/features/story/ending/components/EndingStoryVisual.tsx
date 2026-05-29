import bgAidaSrc from '@/assets/images/story/ending/bg-aida.webp'
import bgAi1Src from '@/assets/images/story/ending/bg-ai-1.webp'
import bgAi2Src from '@/assets/images/story/ending/bg-ai-2.webp'
import bgAi3Src from '@/assets/images/story/ending/bg-ai-3.webp'
import bgCapySrc from '@/assets/images/story/ending/bg-capy.webp'
import bgHoho1Src from '@/assets/images/story/ending/bg-hoho-1.webp'
import bgHoho2Src from '@/assets/images/story/ending/bg-hoho-2.webp'
import bgNami1Src from '@/assets/images/story/ending/bg-nami-1.webp'
import bgNami2Src from '@/assets/images/story/ending/bg-nami-2.webp'
import bgWoni1Src from '@/assets/images/story/ending/bg-woni-1.webp'
import bgWoni2Src from '@/assets/images/story/ending/bg-woni-2.webp'
import dialogPanelSrc from '@/assets/images/story/ending/dialog.webp'
import idaLogoSrc from '@/assets/images/story/ending/ida.webp'
import namePanelSrc from '@/assets/images/story/ending/name.webp'
import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle-1.padded.webp'
import aiThinkSrc from '@/assets/sprites/characters/ai/ai-think.webp'
import cappyIdleSrc from '@/assets/sprites/characters/cappy/cappy-idle.webp'
import hohoIdleSrc from '@/assets/sprites/characters/hoho/hoho-idle.webp'
import namiIdleSrc from '@/assets/sprites/characters/nami/nami-idle-1.webp'
import namiTalkSrc from '@/assets/sprites/characters/nami/nami_talk.webp'
import wonniIdleSrc from '@/assets/sprites/characters/wonni/wonni-idle.webp'

import type { StoryScene } from '../../types'
import { getPlayerCharacterAssets } from '../../utils/playerCharacterAssets'
import type { EndingStoryTransitionEffect } from '../endingStory'

type EndingCharacter = {
  id: string
  name: string
  imageSrc: string
}

function getEndingCharacters(playerImageSrc: string): EndingCharacter[] {
  return [
  { id: 'nami', name: '나미', imageSrc: namiIdleSrc },
  { id: 'wonni', name: '워니', imageSrc: wonniIdleSrc },
  { id: 'hoho', name: '호호', imageSrc: hohoIdleSrc },
  { id: 'cappy', name: '카피', imageSrc: cappyIdleSrc },
  { id: 'player', name: '플레이어', imageSrc: playerImageSrc },
  { id: 'ai', name: '아이', imageSrc: aiIdleSrc },
  ]
}

const ENDING_BACKGROUND_SOURCES = [
  bgAidaSrc,
  bgNami1Src,
  bgNami2Src,
  bgWoni1Src,
  bgWoni2Src,
  bgHoho1Src,
  bgHoho2Src,
  bgCapySrc,
  bgAi1Src,
  bgAi2Src,
  bgAi3Src,
]

export function EndingStoryBackgroundPreloader() {
  return (
    <div className="ending-story-background-preloader" aria-hidden="true">
      {ENDING_BACKGROUND_SOURCES.map((backgroundSrc) => (
        <img key={backgroundSrc} src={backgroundSrc} alt="" decoding="async" />
      ))}
    </div>
  )
}

function getSpeakingCharacterId(scene: StoryScene) {
  return scene.characters?.find((character) => character.speaking)?.id ?? null
}

function getEndingBackgroundSrc(_scene: StoryScene) {
  if (_scene.sourceId === 'S262') return bgNami1Src
  if (_scene.sourceId === 'S263') return bgNami2Src
  if (_scene.sourceId === 'S265') return bgWoni1Src
  if (_scene.sourceId === 'S266') return bgWoni2Src
  if (_scene.sourceId === 'S268') return bgHoho1Src
  if (_scene.sourceId === 'S269') return bgHoho2Src
  if (_scene.sourceId === 'S271') return bgCapySrc
  if (_scene.sourceId === 'S273') return bgAi1Src
  if (_scene.sourceId === 'S274') return bgAi2Src
  if (_scene.sourceId === 'S275') return bgAi3Src
  if (_scene.sourceId === 'S276') return bgAi2Src
  if (_scene.sourceId === 'S277') return bgAi2Src
  return bgAidaSrc
}

function getVisibleEndingCharacters(scene: StoryScene, endingCharacters: EndingCharacter[]) {
  if (scene.sourceId === 'S264') {
    return endingCharacters.filter((character) =>
      ['wonni', 'player', 'ai'].includes(character.id),
    )
  }

  if (scene.sourceId === 'S267') {
    return endingCharacters.filter((character) =>
      ['hoho', 'player', 'ai'].includes(character.id),
    )
  }

  if (scene.sourceId === 'S270') {
    return endingCharacters.filter((character) =>
      ['cappy', 'player', 'ai'].includes(character.id),
    )
  }

  if (scene.sourceId === 'S272') {
    return endingCharacters.filter((character) =>
      ['ai', 'player'].includes(character.id),
    )
  }

  if (
    scene.sourceId === 'S262' ||
    scene.sourceId === 'S263' ||
    scene.sourceId === 'S265' ||
    scene.sourceId === 'S266' ||
    scene.sourceId === 'S268' ||
    scene.sourceId === 'S269' ||
    scene.sourceId === 'S271' ||
    scene.sourceId === 'S273' ||
    scene.sourceId === 'S274' ||
    scene.sourceId === 'S275' ||
    scene.sourceId === 'S276' ||
    scene.sourceId === 'S277'
  ) return []

  if (scene.sourceId === 'S261') {
    return endingCharacters.filter((character) =>
      ['nami', 'player', 'ai'].includes(character.id),
    )
  }

  return endingCharacters
}

function getEndingCharacterImageSrc(scene: StoryScene, character: EndingCharacter) {
  if (scene.sourceId === 'S261' && character.id === 'nami') return namiTalkSrc
  if (scene.sourceId === 'S272' && character.id === 'ai') return aiThinkSrc
  return character.imageSrc
}

function shouldIgnoreDialogueCardClick(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(target.closest('button, input, textarea, select'))
}

type EndingStoryVisualProps = {
  scene: StoryScene
  onAdvance?: () => void
  onSkip?: () => void
  showSkip?: boolean
  isHomeTransitioning?: boolean
  selectedCharacterId?: number | null
  transitionEffect?: EndingStoryTransitionEffect | null
}

export default function EndingStoryVisual({
  scene,
  onAdvance,
  onSkip,
  showSkip = false,
  isHomeTransitioning = false,
  selectedCharacterId = null,
  transitionEffect = null,
}: EndingStoryVisualProps) {
  const speakingCharacterId = getSpeakingCharacterId(scene)
  const isOverviewScene = scene.sourceId === 'S260'
  const isNamiBrightScene = scene.sourceId === 'S261'
  const isNamiConfusionScene = scene.sourceId === 'S262'
  const isNamiLessonScene = scene.sourceId === 'S263'
  const isWonniBrightScene = scene.sourceId === 'S264'
  const isWonniMistakeScene = scene.sourceId === 'S265'
  const isWonniLearningScene = scene.sourceId === 'S266'
  const isHohoBrightScene = scene.sourceId === 'S267'
  const isHohoRumorScene = scene.sourceId === 'S268'
  const isHohoEvidenceScene = scene.sourceId === 'S269'
  const isCappyBrightScene = scene.sourceId === 'S270'
  const isCappyReliefScene = scene.sourceId === 'S271'
  const isAiPraiseScene = scene.sourceId === 'S272'
  const isAiFallibleScene = scene.sourceId === 'S273'
  const isAiTrustScene = scene.sourceId === 'S274'
  const isAiReasonScene = scene.sourceId === 'S275'
  const isAiWelcomeScene = scene.sourceId === 'S276'
  const isEndingLogoScene = scene.sourceId === 'S277'
  const isStoryRecallScene =
    isNamiConfusionScene ||
    isNamiLessonScene ||
    isWonniMistakeScene ||
    isWonniLearningScene ||
    isHohoRumorScene ||
    isHohoEvidenceScene
  const isStoryFocusScene = isAiFallibleScene || isAiTrustScene || isAiReasonScene
  const usesCustomDialogue =
    isNamiBrightScene ||
    isNamiConfusionScene ||
    isNamiLessonScene ||
    isWonniBrightScene ||
    isWonniMistakeScene ||
    isWonniLearningScene ||
    isHohoBrightScene ||
    isHohoRumorScene ||
    isHohoEvidenceScene ||
    isCappyBrightScene ||
    isCappyReliefScene ||
    isAiPraiseScene ||
    isAiFallibleScene ||
    isAiTrustScene ||
    isAiReasonScene ||
    isAiWelcomeScene
  const usesImageBackground =
    isOverviewScene ||
    isNamiBrightScene ||
    isNamiConfusionScene ||
    isNamiLessonScene ||
    isWonniBrightScene ||
    isWonniMistakeScene ||
    isWonniLearningScene ||
    isHohoBrightScene ||
    isHohoRumorScene ||
    isHohoEvidenceScene ||
    isCappyBrightScene ||
    isCappyReliefScene ||
    isAiPraiseScene ||
    isAiFallibleScene ||
    isAiTrustScene ||
    isAiReasonScene ||
    isAiWelcomeScene ||
    isEndingLogoScene
  const isFinalScene = false
  const playerAssets = getPlayerCharacterAssets(selectedCharacterId)
  const endingCharacters = getEndingCharacters(playerAssets.idlePortrait)
  const visibleCharacters = getVisibleEndingCharacters(scene, endingCharacters)
  const transitionEffectEnabled = transitionEffect !== null
  const isNamiZoomTransition = transitionEffect === 'nami-zoom'

  return (
    <div
      className={`ending-story-visual${isOverviewScene ? ' is-overview' : ''}${
        isNamiBrightScene ? ' is-nami-bright' : ''
      }${
        isNamiConfusionScene ? ' is-nami-confusion' : ''
      }${
        isNamiLessonScene ? ' is-nami-lesson' : ''
      }${
        isWonniBrightScene ? ' is-wonni-bright' : ''
      }${
        isWonniMistakeScene ? ' is-wonni-mistake' : ''
      }${
        isWonniLearningScene ? ' is-wonni-learning' : ''
      }${
        isHohoBrightScene ? ' is-hoho-bright' : ''
      }${
        isHohoRumorScene ? ' is-hoho-rumor' : ''
      }${
        isHohoEvidenceScene ? ' is-hoho-evidence' : ''
      }${
        isCappyBrightScene ? ' is-cappy-bright' : ''
      }${
        isCappyReliefScene ? ' is-cappy-relief' : ''
      }${
        isAiPraiseScene ? ' is-ai-praise' : ''
      }${
        isAiFallibleScene ? ' is-ai-fallible' : ''
      }${
        isAiTrustScene ? ' is-ai-trust' : ''
      }${
        isAiReasonScene ? ' is-ai-reason' : ''
      }${
        isAiWelcomeScene ? ' is-ai-welcome' : ''
      }${
        isEndingLogoScene ? ' is-ending-logo' : ''
      }${
        transitionEffectEnabled ? ' is-transition-animated' : ''
      }${
        isNamiZoomTransition ? ' is-nami-zoom-transition' : ''
      }${
        transitionEffectEnabled && isStoryRecallScene ? ' is-story-recall' : ''
      }${
        transitionEffectEnabled && isStoryFocusScene ? ' is-story-focus' : ''
      }${
        transitionEffectEnabled && isEndingLogoScene ? ' is-final-fade' : ''
      }${
        isHomeTransitioning ? ' is-home-transitioning' : ''
      }${
        isFinalScene ? ' is-final' : ''
      }`}
      onClick={
        (isEndingLogoScene && !isHomeTransitioning) || isNamiBrightScene
          ? onAdvance
          : undefined
      }
    >
      {usesImageBackground ? (
        <div
          className="ending-story-background-image"
          style={{ backgroundImage: `url(${getEndingBackgroundSrc(scene)})` }}
          aria-hidden="true"
        />
      ) : (
        <>
          <div className="ending-story-sky" aria-hidden="true" />
          <div className="ending-story-plaza" aria-hidden="true">
            <div className="ending-story-fountain" />
            <div className="ending-story-glow" />
          </div>
        </>
      )}
      <div className="ending-story-cast" aria-hidden="true">
        {visibleCharacters.map((character) => (
          <div
            key={character.id}
            className={`ending-story-character ending-story-character-${character.id}${
              speakingCharacterId === character.id ? ' is-speaking' : ''
            }`}
          >
            <img src={getEndingCharacterImageSrc(scene, character)} alt="" draggable="false" />
            <span>{character.name}</span>
          </div>
        ))}
      </div>
      {usesCustomDialogue ? (
        <div
          className={`ending-story-dialogue-card${onAdvance ? ' can-advance' : ''}`}
          onClick={(event) => {
            if (!onAdvance || shouldIgnoreDialogueCardClick(event.target)) return
            onAdvance()
          }}
        >
          <img className="ending-story-dialogue-image" src={dialogPanelSrc} alt="" draggable="false" />
          <img className="ending-story-dialogue-name-image" src={namePanelSrc} alt="" draggable="false" />
          <div className="ending-story-dialogue-speaker">{scene.speaker}</div>
          <div className="ending-story-dialogue-text">{scene.body}</div>
          {showSkip && onSkip ? (
            <button
              className="story-skip-action"
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onSkip()
              }}
            >
              스킵
            </button>
          ) : null}
          {onAdvance ? (
            <button
              className="ending-story-dialogue-next"
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onAdvance()
              }}
            >
              다음 <span aria-hidden="true">▶</span>
            </button>
          ) : null}
        </div>
      ) : null}
      {showSkip && onSkip && !usesCustomDialogue ? (
        <button
          className="story-skip-action"
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onSkip()
          }}
        >
          스킵
        </button>
      ) : null}
      {isEndingLogoScene ? (
        <div className="ending-story-ending-overlay">
          <div className="ending-story-ending-frame">
            <img className="ending-story-ending-logo" src={idaLogoSrc} alt="" draggable="false" />
            <div className="ending-story-ending-caption-rich">
              AI가 <span className="ending-story-ending-caption-wrong">틀리는</span> 순간,{' '}
              <span className="ending-story-ending-caption-learning">배움</span>이 시작된다
            </div>
            {onAdvance ? (
              <button
                className="ending-story-home-button"
                type="button"
                disabled={isHomeTransitioning}
                onClick={(event) => {
                  event.stopPropagation()
                  onAdvance()
                }}
              >
                마을로 돌아가기 <span aria-hidden="true">▶</span>
              </button>
            ) : null}
            <div className="ending-story-ending-caption">
              AI가 틀리는 순간, 배움이 시작된다
            </div>
          </div>
        </div>
      ) : null}
      {isFinalScene ? (
        <div className="ending-story-final-caption" aria-hidden="true">
          AI가 틀리는 순간, 배움이 시작된다.
        </div>
      ) : null}
    </div>
  )
}
