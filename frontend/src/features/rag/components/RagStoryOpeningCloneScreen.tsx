import { useEffect, useRef, useState } from 'react'

import rag5Book3WideSrc from '@/assets/images/story/rag/rag-2/book3-empty-wide.webp'
import choiceStampSrc from '@/assets/images/story/rag/stamp.webp'
import playerImageSrc from '@/assets/images/story/rag/player_img.webp'
import selectOption1Src from '@/assets/images/story/rag/rag-2/select_1.webp'
import selectOption2Src from '@/assets/images/story/rag/rag-2/select_2.webp'
import selectOption3Src from '@/assets/images/story/rag/rag-2/select_3.webp'
import hohoIdlePortraitSrc from '@/assets/sprites/characters/portraits/hoho-idle-1.webp'
import hohoPortraitSrc from '@/assets/sprites/characters/portraits/hoho_holding_book_portrait.webp'
import RagStoryVisual from '@/features/story/rag/components/RagStoryVisual'
import '@/features/story/rag/story-rag.css'
import { StoryCharacterDialogueLeft } from '@/features/story/shared/components/StoryCharacterDialogue'
import { useSFX } from '@/features/story/shared/hooks/useSFX'
import type { StoryScene } from '@/features/story/types'
import { getPlayerCharacterAssets } from '@/features/story/utils/playerCharacterAssets'
import { getRagSpeakerDialogueConfig } from '@/features/story/utils/ragSpeakerDialogue'

import type { RagResidentProfile } from '../types'
import RagMissionFrame from './RagMissionFrame'
import RagTypewriterText from './RagTypewriterText'

type RagStoryOpeningCloneScreenProps = {
  stepNumber: number
  residentProfile: RagResidentProfile
  initialTypingComplete?: boolean
  initialStampImpactComplete?: boolean
  selectedCharacterId?: number | null
  onTypingReadyChange?: (isReady: boolean) => void
  onNext: (nextStepNumber?: number) => void
}

const STAMP_IMPACT_ADVANCE_DELAY_MS = 650

type StoryCloneScene = {
  speaker?: '아이' | '카피' | '호호'
  text?: string
  highlightText?: string
  showQuestion?: boolean
  showResidentCard?: boolean
  canAdvance?: boolean
}

const DANGER_QUESTION_CHOICES = [
  {
    id: 'many-info',
    number: '1',
    label: '아무 정보나 많이 주기',
    iconSrc: selectOption1Src,
    nextStepNumber: 9,
  },
  {
    id: 'accurate-source',
    number: '2',
    label: '정확한 자료를 주고 답하게 하기',
    iconSrc: selectOption2Src,
    nextStepNumber: 8,
  },
  {
    id: 'imagine-answer',
    number: '3',
    label: 'AI가 스스로 상상해서 대답하게 하기',
    iconSrc: selectOption3Src,
    nextStepNumber: 9,
  },
]

const VISUAL_SCENE: StoryScene = {
  id: 'rag-story-opening-clone',
  sourceId: 'S191',
  chapter: 'Ch.03',
  section: 'RAG 미션 연결',
  kind: 'dialogue',
  title: '마을사무소에서 이어지는 RAG 미션',
  speaker: '카피',
  body: '',
  visualCharacters: [
    {
      id: 'hoho',
      spriteKey: 'hoho_idle',
      animation: 'idle',
      x: '20%',
      y: '17%',
      width: '13.5%',
      zIndex: 3,
    },
    {
      id: 'office-ai',
      spriteKey: 'community_center_bot_pixel_idle',
      animation: 'idle',
      x: '35%',
      y: '32%',
      width: '18%',
      zIndex: 3,
    },
  ],
  nextSceneId: 'rag-story-opening-next',
}

// eslint-disable-next-line react-refresh/only-export-components
export function shouldShowStampForStoryOpening(stepNumber: number, isTypingComplete: boolean): boolean {
  return stepNumber === 11 && isTypingComplete
}

// eslint-disable-next-line react-refresh/only-export-components
export function shouldShowAdvanceForStoryOpening(
  stepNumber: number,
  isTypingComplete: boolean,
  isStampImpactComplete: boolean,
): boolean {
  if (!isTypingComplete) return false
  if (stepNumber !== 11) return true
  return isStampImpactComplete
}

function getScene(stepNumber: number): StoryCloneScene {
  if (stepNumber === 6) {
    return {
      speaker: '아이',
      text: '자료에 없으면, 모른다고 말하는 게 더 정확할 때도 있어.',
      highlightText: '모른다고',
      canAdvance: true,
    }
  }

  if (stepNumber === 7) {
    return {
      speaker: '아이',
      text: 'AI가 정확하게 답하려면 가장 중요한 건 뭐였지?',
      highlightText: '정확하게 답하려면',
      showQuestion: true,
      canAdvance: false,
    }
  }

  if (stepNumber === 8) {
    return {
      speaker: '아이',
      text: '좋아! 정확한 자료를 골랐어.',
      highlightText: '정확한 자료',
      canAdvance: true,
    }
  }

  if (stepNumber === 9) {
    return {
      speaker: '아이',
      text: '앗, 이 자료는 조금 위험해! 정확한 자료를 다시 골라보자!',
      highlightText: '정확한 자료',
      canAdvance: true,
    }
  }

  if (stepNumber === 10) {
    return {
      speaker: '호호',
      text: '이제 진짜 주민으로 등록할 수 있어요!',
      canAdvance: true,
    }
  }

  if (stepNumber === 11) {
    return {
      speaker: '호호',
      text: '이제 진짜 우리 마을 주민이에요!',
      showResidentCard: true,
      canAdvance: true,
    }
  }

  return {
    speaker: '아이',
    text: 'AI의 답을 볼 때는 근거를 확인해야 해.',
    highlightText: '근거',
    canAdvance: true,
  }
}

function StoryCloneQuestion({
  attemptKey,
  disableRevealAnimation,
  onCorrect,
  onWrong,
}: {
  attemptKey: number
  disableRevealAnimation: boolean
  onCorrect: () => void
  onWrong: () => void
}) {
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null)
  const nextTimerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedChoiceId(null)
  }, [attemptKey])

  useEffect(() => () => {
    if (nextTimerRef.current !== undefined) {
      window.clearTimeout(nextTimerRef.current)
    }
  }, [])

  const handleSelect = (choice: typeof DANGER_QUESTION_CHOICES[number]) => {
    if (selectedChoiceId) return

    setSelectedChoiceId(choice.id)
    nextTimerRef.current = window.setTimeout(() => {
      if (choice.id === 'accurate-source') {
        onCorrect()
        return
      }

      onWrong()
    }, 760)
  }

  return (
    <div className="rag-story-danger-choice-wrap">
      <strong className="rag-story-danger-choice-title">정답을 골라보세요!</strong>
      <div className="rag-story-danger-choice-panel" role="group" aria-label="AI가 정확하게 답하기 위한 조건 고르기">
        {DANGER_QUESTION_CHOICES.map((choice) => {
          const isAnswer = choice.id === 'accurate-source'
          const isSelected = selectedChoiceId === choice.id
          const isWrongSelected = Boolean(selectedChoiceId && selectedChoiceId !== 'accurate-source')
          const feedbackClassName = isSelected
            ? isAnswer
              ? ' correct'
              : ' wrong'
            : isAnswer && isWrongSelected
              ? ' answer-hint'
              : ''

          return (
            <button
              key={choice.id}
              type="button"
              className={`rag-story-danger-choice-box${disableRevealAnimation ? ' no-reveal' : ''}${feedbackClassName}`}
              onClick={() => handleSelect(choice)}
              disabled={Boolean(selectedChoiceId)}
            >
              <span className="rag-story-danger-choice-icon">
                <img src={choice.iconSrc} alt="" draggable="false" />
                <span>{choice.number}</span>
              </span>
              <span className="rag-story-danger-choice-label">
                {choice.label}
              </span>
              {isSelected && isAnswer ? (
                <span className="rag-story-choice-sparkles" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function StoryCloneResidentCard({
  profile,
  showStamp,
  selectedCharacterId,
}: {
  profile: RagResidentProfile
  showStamp: boolean
  selectedCharacterId?: number | null
}) {
  const playerAssets = getPlayerCharacterAssets(selectedCharacterId)

  return (
    <section className={`rag-story-resident-book${showStamp ? ' stamp-impact' : ''}`} aria-label="등록된 주민 카드">
      <img className="rag-a3-book" src={rag5Book3WideSrc} alt="" aria-hidden="true" />
      <div className="rag-a3-profile-frame" aria-hidden="true">
        <img
          className={selectedCharacterId === 2 ? 'rag-player2-card-image' : undefined}
          src={selectedCharacterId === 2 ? playerAssets.idlePortrait : playerImageSrc}
          alt=""
          draggable="false"
        />
      </div>
      <h2 className="book-line name">{profile.nickname || '플레이어'}</h2>
      <p>
        <span className="book-line color">저는 {profile.favoriteColor}을 좋아하고,</span>
        <span className="book-line food">{profile.favoriteFood}을 즐겨 먹는답니다.</span>
      </p>
      {showStamp ? <img className="rag-story-resident-stamp" src={choiceStampSrc} alt="등록 완료" /> : null}
    </section>
  )
}

function StoryCloneDialogue({
  scene,
  isTypingComplete,
  disableTypewriter,
  selectedCharacterId,
  onTypingComplete,
  onNext,
}: {
  scene: StoryCloneScene
  isTypingComplete: boolean
  disableTypewriter: boolean
  selectedCharacterId?: number | null
  onTypingComplete: () => void
  onNext: () => void
}) {
  const { playSFX } = useSFX()
  if (!scene.speaker || !scene.text) return null
  const speakerDialogue = getRagSpeakerDialogueConfig('RAG', scene.speaker, selectedCharacterId)
  if (!speakerDialogue) return null
  const advanceDialogue = () => {
    playSFX('click', false, 0.5)
    onNext()
  }

  const isHohoRegistrationIntro = scene.speaker === '호호'
    && (
      scene.text === '이제 진짜 주민으로 등록할 수 있어요!'
      || scene.text === '이제 진짜 우리 마을 주민이에요!'
    )
  const portraitSrc = scene.speaker === '호호'
    ? isHohoRegistrationIntro
      ? hohoIdlePortraitSrc
      : hohoPortraitSrc
    : speakerDialogue.characterImageSrc
  const portraitClassName = [
    scene.speaker === '호호' && isHohoRegistrationIntro
      ? `${speakerDialogue.portraitClassName} rag-portrait-hoho-registration`
      : speakerDialogue.portraitClassName,
    scene.speaker === '아이' ? 'rag-story-opening-ai-portrait' : null,
  ].filter(Boolean).join(' ')

  return (
    <StoryCharacterDialogueLeft
      characterName={speakerDialogue.characterName}
      characterImageSrc={portraitSrc}
      portraitClassName={portraitClassName}
      portraitBottomOffset={speakerDialogue.portraitBottomOffset}
      advanceLabel={scene.canAdvance && isTypingComplete ? '다음' : undefined}
      canAdvance={Boolean(scene.canAdvance && isTypingComplete)}
      panelClassName="rag-story-opening-dialogue"
      onAdvance={advanceDialogue}
    >
      {disableTypewriter ? (
        <p className="story-dialogue-text">
          {scene.highlightText && scene.text.includes(scene.highlightText) ? (
            <>
              {scene.text.slice(0, scene.text.indexOf(scene.highlightText))}
              <span className="rag-story-keyword-red">{scene.highlightText}</span>
              {scene.text.slice(scene.text.indexOf(scene.highlightText) + scene.highlightText.length)}
            </>
          ) : scene.text}
        </p>
      ) : (
        <RagTypewriterText
          text={scene.text}
          className="story-dialogue-text"
          highlightText={scene.highlightText}
          highlightClassName="rag-story-keyword-red"
          speed={45}
          completeDelay={0}
          onComplete={onTypingComplete}
        />
      )}
    </StoryCharacterDialogueLeft>
  )
}

export default function RagStoryOpeningCloneScreen({
  stepNumber,
  residentProfile,
  initialTypingComplete = false,
  initialStampImpactComplete = false,
  selectedCharacterId = null,
  onTypingReadyChange,
  onNext,
}: RagStoryOpeningCloneScreenProps) {
  const [showWrongFeedback, setShowWrongFeedback] = useState(false)
  const [wrongAttemptKey, setWrongAttemptKey] = useState(0)
  const wrongFeedbackResetTimerRef = useRef<number | undefined>(undefined)
  const baseScene = getScene(stepNumber)
  const scene = stepNumber === 7 && showWrongFeedback
    ? {
      ...baseScene,
      text: '앗, 이 자료는 조금 위험해! 정확한 자료를 다시 골라보자!',
      highlightText: '정확한 자료',
    }
    : baseScene
  const isRetryQuestion = stepNumber === 7 && wrongAttemptKey > 0 && !showWrongFeedback
  const hasTypewriterDialogue = Boolean(scene.speaker && scene.text)
  const [isTypingComplete, setIsTypingComplete] = useState(() => initialTypingComplete || !hasTypewriterDialogue)
  const [isStampImpactComplete, setIsStampImpactComplete] = useState(initialStampImpactComplete)
  const showResidentStamp = shouldShowStampForStoryOpening(stepNumber, isTypingComplete)
  const canAdvanceDialogue = shouldShowAdvanceForStoryOpening(stepNumber, isTypingComplete, isStampImpactComplete)

  useEffect(() => {
    if (wrongFeedbackResetTimerRef.current !== undefined) {
      window.clearTimeout(wrongFeedbackResetTimerRef.current)
      wrongFeedbackResetTimerRef.current = undefined
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowWrongFeedback(false)
    setIsStampImpactComplete(initialStampImpactComplete)
  }, [initialStampImpactComplete, stepNumber])

  useEffect(() => () => {
    if (wrongFeedbackResetTimerRef.current !== undefined) {
      window.clearTimeout(wrongFeedbackResetTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const isReady = initialTypingComplete || !hasTypewriterDialogue || isRetryQuestion
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsTypingComplete(isReady)
    onTypingReadyChange?.(stepNumber === 11 ? false : isReady)
  }, [hasTypewriterDialogue, initialTypingComplete, isRetryQuestion, onTypingReadyChange, scene.text, stepNumber, wrongAttemptKey])

  useEffect(() => {
    if (!showResidentStamp) return undefined

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsStampImpactComplete(initialStampImpactComplete)
    if (initialStampImpactComplete) {
      onTypingReadyChange?.(true)
      return undefined
    }

    onTypingReadyChange?.(false)
    const stampTimer = window.setTimeout(() => {
      setIsStampImpactComplete(true)
      onTypingReadyChange?.(true)
    }, STAMP_IMPACT_ADVANCE_DELAY_MS)

    return () => window.clearTimeout(stampTimer)
  }, [initialStampImpactComplete, onTypingReadyChange, showResidentStamp])

  const completeTyping = () => {
    setIsTypingComplete(true)
    onTypingReadyChange?.(stepNumber !== 11)

    if (stepNumber === 7 && showWrongFeedback) {
      wrongFeedbackResetTimerRef.current = window.setTimeout(() => {
        setIsTypingComplete(true)
        onTypingReadyChange?.(true)
        setShowWrongFeedback(false)
        setWrongAttemptKey((current) => current + 1)
        wrongFeedbackResetTimerRef.current = undefined
      }, 900)
    }
  }

  const handleCorrectChoice = () => {
    setShowWrongFeedback(false)
    onNext(8)
  }

  const handleWrongChoice = () => {
    setShowWrongFeedback(true)
  }

  return (
    <RagMissionFrame
      title="RAG 스토리"
      world={<RagStoryVisual scene={VISUAL_SCENE} selectedCharacterId={selectedCharacterId} />}
      dialogue={(
        <StoryCloneDialogue
          scene={scene}
          isTypingComplete={canAdvanceDialogue}
          disableTypewriter={isRetryQuestion || initialTypingComplete}
          selectedCharacterId={selectedCharacterId}
          onTypingComplete={completeTyping}
          onNext={() => onNext()}
        />
      )}
      mainClassName="rag-story-opening-main"
    >
      <div
        className={[
          'rag-story-opening-stage',
          scene.showQuestion && (isTypingComplete || showWrongFeedback) ? 'choice-active' : '',
          scene.showResidentCard ? 'resident-card-active' : '',
        ].filter(Boolean).join(' ')}
      >
        {scene.showQuestion && (isTypingComplete || showWrongFeedback) ? (
          <StoryCloneQuestion
            attemptKey={wrongAttemptKey}
            disableRevealAnimation={wrongAttemptKey > 0}
            onCorrect={handleCorrectChoice}
            onWrong={handleWrongChoice}
          />
        ) : null}
        {scene.showResidentCard ? (
          <StoryCloneResidentCard
            profile={residentProfile}
            showStamp={showResidentStamp}
            selectedCharacterId={selectedCharacterId}
          />
        ) : null}
      </div>
    </RagMissionFrame>
  )
}
