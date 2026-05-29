import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { useBgm } from '@/features/audio/BgmProvider'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import { useStoryTTS } from '../../shared/hooks/useStoryTTS'
import StoryDialogue from '../../shared/components/StoryDialogue'
import StoryDialoguePanel from '../../shared/components/StoryDialoguePanel'
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from '../../shared/components/StoryCharacterDialogue'
import StoryMiniGameShell from '../../shared/components/StoryMiniGameShell'
import StorySceneFrame from '../../shared/components/StorySceneFrame'
import {
  getEndingStoryScene,
  getEndingDebugStepFromSceneId,
  getEndingStorySceneIdFromDebugStep,
  getEndingStoryTransitionEffect,
  getInitialEndingStoryScene,
  getNextEndingStorySceneId,
} from '../endingStory'
import { getEndingStoryTts } from '../endingTts'
import EndingStoryVisual, { EndingStoryBackgroundPreloader } from '../components/EndingStoryVisual'
import { loadStoryProfileDraft, type StoryProfileDraft } from '../../utils/storyProfileDraft'
import { getStorySpeakerDialogueConfig } from '../../utils/storySpeakerDialogue'
import { shouldAdvanceStoryFromKeyboard } from '../../utils/storyAdvanceInput'
import type { StoryScene } from '../../types'
import { useAuth } from '@/hooks/useAuth'

import '../../shared/story.css'
import '../story-ending.css'

const ENDING_OVERVIEW_AUTO_ADVANCE_MS = 2000
const ENDING_SKIP_TARGET_SCENE_ID = 'ending-s272'
const ENDING_STORY_SKIP_SOURCE_IDS = new Set([
  'S260',
  'S261',
  'S262',
  'S263',
  'S264',
  'S265',
  'S266',
  'S267',
  'S268',
  'S269',
  'S270',
  'S271',
])

function replaceEndingTokens(value: string, profile: StoryProfileDraft) {
  return value.replaceAll('[닉네임]', profile.nickname)
}

function replaceEndingProfileTokens(value: string, profile: StoryProfileDraft) {
  return replaceEndingTokens(value, profile).replaceAll('[닉네임]', profile.nickname)
}

function usesEndingCustomSceneLayout(scene: StoryScene) {
  return (
    scene.sourceId === 'S261' ||
    scene.sourceId === 'S262' ||
    scene.sourceId === 'S263' ||
    scene.sourceId === 'S264' ||
    scene.sourceId === 'S265' ||
    scene.sourceId === 'S266' ||
    scene.sourceId === 'S267' ||
    scene.sourceId === 'S268' ||
    scene.sourceId === 'S269' ||
    scene.sourceId === 'S270' ||
    scene.sourceId === 'S271' ||
    scene.sourceId === 'S272' ||
    scene.sourceId === 'S273' ||
    scene.sourceId === 'S274' ||
    scene.sourceId === 'S275' ||
    scene.sourceId === 'S276' ||
    scene.sourceId === 'S277'
  )
}

function applyEndingProfile(scene: StoryScene, profile: StoryProfileDraft): StoryScene {
  if (scene.sourceId === 'S261') {
    return {
      ...scene,
      title: '나미가 고마움을 전한다.',
      speaker: '나미',
      body: `${profile.nickname}! 너 덕분에 동물유치원이 다시 밝아졌어!`,
      characters: [{ id: 'nami', name: '나미', position: 'left', speaking: true, portraitKey: 'namiIdle' }],
    }
  }

  if (scene.sourceId === 'S262') {
    return {
      ...scene,
      title: '나미가 AI가 헷갈린 이유를 말한다.',
      speaker: '나미',
      body: 'AI가 자꾸 고양이랑 강아지를 헷갈렸던 이유도 이제 알겠어',
      characters: [{ id: 'nami', name: '나미', position: 'left', speaking: true, portraitKey: 'namiIdle' }],
    }
  }

  if (scene.sourceId === 'S263') {
    return {
      ...scene,
      title: '나미가 데이터 편향을 정리한다.',
      speaker: '나미',
      body: '한쪽 모습만 배우면, AI도 똑같이 헷갈릴 수 있는 거였어!',
      characters: [{ id: 'nami', name: '나미', position: 'left', speaking: true, portraitKey: 'namiIdle' }],
    }
  }

  if (scene.sourceId === 'S264') {
    return {
      ...scene,
      title: '워니가 숫자 학습 결과를 말한다.',
      speaker: '워니',
      body: `${profile.nickname}! 숫자들도 이제 훨씬 잘 알아보게 됐어!`,
      characters: [{ id: 'wonni', name: '워니', position: 'left', speaking: true, portraitKey: 'wonniIdle' }],
    }
  }

  if (scene.sourceId === 'S265') {
    return {
      ...scene,
      title: '워니가 숫자 실수를 떠올린다.',
      speaker: '워니',
      body: '처음엔 AI가 자꾸 비슷한 숫자를 틀렸는데...',
      characters: [{ id: 'wonni', name: '워니', position: 'left', speaking: true, portraitKey: 'wonniIdle' }],
    }
  }

  if (scene.sourceId === 'S266') {
    return {
      ...scene,
      title: '워니가 새 예시로 배운다.',
      speaker: '워니',
      body: '새로운 예시를 다시 보여주니까 점점 더 잘 배우더라!',
      characters: [{ id: 'wonni', name: '워니', position: 'left', speaking: true, portraitKey: 'wonniIdle' }],
    }
  }

  if (scene.sourceId === 'S267') {
    return {
      ...scene,
      title: '호호가 마을사무소 이야기를 한다.',
      speaker: '호호',
      body: `${profile.nickname}님 덕분에 마을사무소도 이제 든든해요!`,
      characters: [{ id: 'hoho', name: '호호', position: 'left', speaking: true, portraitKey: 'hohoIdle' }],
    }
  }

  if (scene.sourceId === 'S268') {
    return {
      ...scene,
      kind: 'dialogue',
      title: '호호가 소문을 경계한다.',
      speaker: '호호',
      body: '소문만 믿으면 AI도 틀린 답을 말할 수 있다는 걸 알게 됐어요.',
      characters: [{ id: 'hoho', name: '호호', position: 'left', speaking: true, portraitKey: 'hohoIdle' }],
    }
  }

  if (scene.sourceId === 'S269') {
    return {
      ...scene,
      title: '호호가 자료 확인을 말한다.',
      speaker: '호호',
      body: '그래서 믿을 수 있는 자료를 확인하는 게 정말 중요하답니다.',
      characters: [{ id: 'hoho', name: '호호', position: 'left', speaking: true, portraitKey: 'hohoIdle' }],
    }
  }

  if (scene.sourceId === 'S270') {
    return {
      ...scene,
      kind: 'dialogue',
      title: '카피가 자료 이야기에 반응한다.',
      speaker: '카피',
      body: '헤헤! AI도 아무 자료나 보면 헷갈린다는 거네?',
      characters: [{ id: 'cappy', name: '카피', position: 'left', speaking: true, portraitKey: 'cappyIdle' }],
    }
  }

  if (scene.sourceId === 'S271') {
    return {
      ...scene,
      kind: 'dialogue',
      title: '카피가 안도한다.',
      speaker: '카피',
      body: '다행이다.. 나만 헷갈리는 줄 알았어!',
      characters: [{ id: 'cappy', name: '카피', position: 'left', speaking: true, portraitKey: 'cappyIdle' }],
    }
  }

  if (scene.sourceId === 'S272') {
    return {
      ...scene,
      title: '아이가 오늘을 돌아본다.',
      speaker: '아이',
      body: '오늘 정말 잘했어. 마을이 다시 환해졌지?',
      characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    }
  }

  if (scene.sourceId === 'S273') {
    return {
      ...scene,
      title: '아이가 AI의 한계를 말한다.',
      speaker: '아이',
      body: 'AI는 똑똑하지만, 가끔 틀릴 수도 있어.',
      characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    }
  }

  if (scene.sourceId === 'S274') {
    return {
      ...scene,
      kind: 'dialogue',
      title: '아이가 답을 그냥 믿지 말라고 말한다.',
      speaker: '아이',
      body: '그래서 답을 그냥 믿기보다...',
      characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    }
  }

  if (scene.sourceId === 'S275') {
    return {
      ...scene,
      title: '아이가 답의 이유를 보라고 말한다.',
      speaker: '아이',
      body: '왜 그런 답이 나왔는지 한 번 더 보는 게 중요해.',
      characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    }
  }

  if (scene.sourceId === 'S276') {
    return {
      ...scene,
      kind: 'dialogue',
      title: '아이가 마지막 인사를 한다.',
      speaker: '아이',
      body: '우리 마을에 와줘서 고마워. 앞으로 잘 지내보자!!',
      characters: [{ id: 'ai', name: '아이', position: 'left', speaking: true, portraitKey: 'aiIdle' }],
    }
  }

  if (scene.sourceId === 'S277') {
    return {
      ...scene,
      kind: 'dialogue',
      title: 'AI가 틀리는 순간, 배움이 시작된다.',
      speaker: '',
      body: 'AI가 틀리는 순간, 배움이 시작된다.',
    }
  }

  return {
    ...scene,
    title: replaceEndingProfileTokens(scene.title, profile),
    body: replaceEndingProfileTokens(scene.body, profile),
  }
}

export default function EndingStoryPage() {
  useBgm('intro2')

  const navigate = useNavigate()
  const { user } = useAuth()
  const { playSFX } = useSFX()
  const { playStoryTTS, stopStoryTTS } = useStoryTTS()
  const [searchParams, setSearchParams] = useSearchParams()
  const debugStep = import.meta.env.DEV ? searchParams.get('debugStep') : null
  const [sceneId, setSceneId] = useState(
    () => getEndingStorySceneIdFromDebugStep(debugStep) ?? getInitialEndingStoryScene().id,
  )
  const [previousSceneId, setPreviousSceneId] = useState<string | null>(null)
  const [storyProfile] = useState<StoryProfileDraft>(() => loadStoryProfileDraft())
  const [isEndingHomeTransitioning, setIsEndingHomeTransitioning] = useState(false)
  const sceneTransitionTimerRef = useRef<number | null>(null)
  const endingHomeTransitionTimerRef = useRef<number | null>(null)
  const overviewAutoAdvanceTimerRef = useRef<number | null>(null)
  const scene = getEndingStoryScene(sceneId)
  const previousScene = previousSceneId ? getEndingStoryScene(previousSceneId) : null
  const resolvedScene = useMemo(
    () => applyEndingProfile(scene, storyProfile),
    [scene, storyProfile],
  )
  const previousResolvedScene = useMemo(
    () => (previousScene ? applyEndingProfile(previousScene, storyProfile) : null),
    [previousScene, storyProfile],
  )
  const selectedCharacterId = user?.selectedCharacter?.characterId
  const speakerDialogue = getStorySpeakerDialogueConfig(resolvedScene, selectedCharacterId)
  const canAdvance = resolvedScene.kind !== 'stage'
  const nextSceneId = getNextEndingStorySceneId(resolvedScene.id)
  const shouldShowEndingSkip =
    typeof resolvedScene.sourceId === 'string' &&
    ENDING_STORY_SKIP_SOURCE_IDS.has(resolvedScene.sourceId)
  const advanceLabel = nextSceneId ? '다음' : '마을로 돌아가기'

  const transitionEffect = previousSceneId
    ? getEndingStoryTransitionEffect(previousSceneId, sceneId)
    : null

  const moveToEndingScene = useCallback((nextEndingSceneId: string) => {
    if (sceneTransitionTimerRef.current !== null) {
      window.clearTimeout(sceneTransitionTimerRef.current)
    }

    const nextTransitionEffect = getEndingStoryTransitionEffect(sceneId, nextEndingSceneId)
    setPreviousSceneId(nextTransitionEffect ? sceneId : null)
    setSceneId(nextEndingSceneId)

    if (nextTransitionEffect) {
      sceneTransitionTimerRef.current = window.setTimeout(() => {
        setPreviousSceneId(null)
        sceneTransitionTimerRef.current = null
      }, nextTransitionEffect === 'nami-zoom' ? 760 : 680)
    } else {
      sceneTransitionTimerRef.current = null
    }
  }, [sceneId])

  const playEndingTtsForScene = useCallback((nextEndingSceneId: string) => {
    const nextResolvedScene = applyEndingProfile(getEndingStoryScene(nextEndingSceneId), storyProfile)
    playStoryTTS(getEndingStoryTts(nextResolvedScene))
  }, [playStoryTTS, storyProfile])

  const advanceStory = useCallback(() => {
    if (isEndingHomeTransitioning) return

    if (nextSceneId) {
      playEndingTtsForScene(nextSceneId)

      if (debugStep) {
        const nextDebugStep = getEndingDebugStepFromSceneId(nextSceneId)
        if (nextDebugStep) {
          const nextParams = new URLSearchParams(searchParams)
          nextParams.set('debugStep', nextDebugStep)
          setSearchParams(nextParams)
        }
      }
      moveToEndingScene(nextSceneId)
      return
    }

    if (resolvedScene.sourceId === 'S277') {
      stopStoryTTS()
      setIsEndingHomeTransitioning(true)
      endingHomeTransitionTimerRef.current = window.setTimeout(() => {
        navigate('/home', { replace: true, state: { fromEnding: true } })
      }, 2600)
      return
    }

    stopStoryTTS()
    navigate('/home', { replace: true })
  }, [
    debugStep,
    isEndingHomeTransitioning,
    navigate,
    nextSceneId,
    playEndingTtsForScene,
    resolvedScene.sourceId,
    moveToEndingScene,
    searchParams,
    setSearchParams,
    stopStoryTTS,
  ])
  const advanceStoryWithClick = useCallback(() => {
    playSFX('click', false, 0.5)
    advanceStory()
  }, [advanceStory, playSFX])
  const skipEndingStoryWithClick = useCallback(() => {
    playSFX('click', false, 0.5)
    playEndingTtsForScene(ENDING_SKIP_TARGET_SCENE_ID)

    if (debugStep) {
      const nextDebugStep = getEndingDebugStepFromSceneId(ENDING_SKIP_TARGET_SCENE_ID)
      if (nextDebugStep) {
        const nextParams = new URLSearchParams(searchParams)
        nextParams.set('debugStep', nextDebugStep)
        setSearchParams(nextParams)
      }
    }

    moveToEndingScene(ENDING_SKIP_TARGET_SCENE_ID)
  }, [
    debugStep,
    moveToEndingScene,
    playEndingTtsForScene,
    playSFX,
    searchParams,
    setSearchParams,
  ])

  useEffect(() => {
    return () => {
      if (sceneTransitionTimerRef.current !== null) {
        window.clearTimeout(sceneTransitionTimerRef.current)
      }
      if (endingHomeTransitionTimerRef.current !== null) {
        window.clearTimeout(endingHomeTransitionTimerRef.current)
      }
      if (overviewAutoAdvanceTimerRef.current !== null) {
        window.clearTimeout(overviewAutoAdvanceTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (overviewAutoAdvanceTimerRef.current !== null) {
      window.clearTimeout(overviewAutoAdvanceTimerRef.current)
      overviewAutoAdvanceTimerRef.current = null
    }

    if (resolvedScene.sourceId !== 'S260' || !nextSceneId || isEndingHomeTransitioning) return

    overviewAutoAdvanceTimerRef.current = window.setTimeout(() => {
      overviewAutoAdvanceTimerRef.current = null
      advanceStory()
    }, ENDING_OVERVIEW_AUTO_ADVANCE_MS)

    return () => {
      if (overviewAutoAdvanceTimerRef.current !== null) {
        window.clearTimeout(overviewAutoAdvanceTimerRef.current)
        overviewAutoAdvanceTimerRef.current = null
      }
    }
  }, [advanceStory, isEndingHomeTransitioning, nextSceneId, resolvedScene.sourceId])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target instanceof HTMLElement ? event.target.tagName : null
      if (!shouldAdvanceStoryFromKeyboard({ code: event.code, targetTagName: target })) return

      event.preventDefault()
      if (event.repeat) return

      advanceStoryWithClick()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [advanceStoryWithClick])

  useEffect(() => {
    const debugSceneId = getEndingStorySceneIdFromDebugStep(debugStep)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (debugSceneId && debugSceneId !== sceneId) moveToEndingScene(debugSceneId)
  }, [debugStep, moveToEndingScene, sceneId])

  const dialogueBody = <StoryDialogue scene={resolvedScene} showSpeaker={!speakerDialogue} />

  const dialoguePanel =
    resolvedScene.kind === 'stage' || usesEndingCustomSceneLayout(resolvedScene) ? null : speakerDialogue?.position === 'right' ? (
      <StoryCharacterDialogueRight
        characterName={speakerDialogue.characterName}
        characterImageSrc={speakerDialogue.characterImageSrc}
        portraitClassName={speakerDialogue.portraitClassName}
        portraitBottomOffset={speakerDialogue.portraitBottomOffset}
        advanceLabel={advanceLabel}
        canAdvance={canAdvance}
        onAdvance={advanceStoryWithClick}
      >
        {dialogueBody}
      </StoryCharacterDialogueRight>
    ) : speakerDialogue ? (
      <StoryCharacterDialogueLeft
        characterName={speakerDialogue.characterName}
        characterImageSrc={speakerDialogue.characterImageSrc}
        portraitClassName={speakerDialogue.portraitClassName}
        portraitBottomOffset={speakerDialogue.portraitBottomOffset}
        advanceLabel={advanceLabel}
        canAdvance={canAdvance}
        onAdvance={advanceStoryWithClick}
      >
        {dialogueBody}
      </StoryCharacterDialogueLeft>
    ) : (
      <StoryDialoguePanel
        advanceLabel={advanceLabel}
        canAdvance={canAdvance}
        onAdvance={advanceStoryWithClick}
      >
        {dialogueBody}
      </StoryDialoguePanel>
    )

  return (
    <main className="story-page">
      <StoryMiniGameShell>
        <EndingStoryBackgroundPreloader />
        <StorySceneFrame
          scene={resolvedScene}
          visual={
            <div className="ending-story-transition-stack">
              {previousResolvedScene ? (
                <div
                  className={`ending-story-transition-layer is-exiting${
                    transitionEffect === 'nami-zoom' ? ' is-nami-zoom-transition' : ''
                  }`}
                  aria-hidden="true"
                >
                  <EndingStoryVisual
                    scene={previousResolvedScene}
                    selectedCharacterId={selectedCharacterId}
                  />
                </div>
              ) : null}
              <div key={resolvedScene.id} className="ending-story-transition-layer is-entering">
                <EndingStoryVisual
                  scene={resolvedScene}
                  isHomeTransitioning={isEndingHomeTransitioning}
                  selectedCharacterId={selectedCharacterId}
                  transitionEffect={transitionEffect}
                  onAdvance={advanceStoryWithClick}
                  onSkip={skipEndingStoryWithClick}
                  showSkip={shouldShowEndingSkip}
                />
              </div>
            </div>
          }
        >
          {dialoguePanel}
          {resolvedScene.kind === 'stage' && resolvedScene.sourceId !== 'S260' ? (
            <button
              aria-label="다음 장면으로 진행"
              className={`story-scene-advance${
                resolvedScene.sourceId === 'S260' ? ' ending-story-overview-advance' : ''
              }`}
              type="button"
              onClick={advanceStoryWithClick}
            >
              <span className="story-scene-advance-label">{advanceLabel}</span>
            </button>
          ) : null}
        </StorySceneFrame>
      </StoryMiniGameShell>
    </main>
  )
}
