import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'

import bookCardSrc from '@/assets/images/story/rag/rag-2/book-3-empty.webp'
import choiceStampSrc from '@/assets/images/story/rag/stamp.webp'
import playerImageSrc from '@/assets/images/story/rag/player_img.webp'
import aiIdleFrame1Src from '@/assets/sprites/story/rag/ai-idle-1.webp'
import aiIdleFrame2Src from '@/assets/sprites/story/rag/ai-idle-2.webp'
import aiIdleFrame3Src from '@/assets/sprites/story/rag/ai-idle-3.webp'
import aiIdleFrame4Src from '@/assets/sprites/story/rag/ai-idle-4.webp'
import botIdleFrame1Src from '@/assets/sprites/story/rag/community_center_bot_idle_1.webp'
import botIdleFrame2Src from '@/assets/sprites/story/rag/community_center_bot_idle_2.webp'
import botIdleFrame3Src from '@/assets/sprites/story/rag/community_center_bot_idle_3.webp'
import botIdleFrame4Src from '@/assets/sprites/story/rag/community_center_bot_idle_4.webp'
import cappyIdleFrame1Src from '@/assets/sprites/story/rag/cappy_delivery_idle_1.webp'
import cappyIdleFrame2Src from '@/assets/sprites/story/rag/cappy_delivery_idle_2.webp'
import cappyIdleFrame3Src from '@/assets/sprites/story/rag/cappy_delivery_idle_3.webp'
import cappyIdleFrame4Src from '@/assets/sprites/story/rag/cappy_delivery_idle_4.webp'
import cappyPortraitSrc from '@/assets/sprites/story/rag/cappy_delivery_portrait.webp'
import hohoIdleFrame1Src from '@/assets/sprites/story/rag/hoho_holding_book_idle_1.webp'
import hohoIdleFrame2Src from '@/assets/sprites/story/rag/hoho_holding_book_idle_2.webp'
import hohoIdleFrame3Src from '@/assets/sprites/story/rag/hoho_holding_book_idle_3.webp'
import hohoIdleFrame4Src from '@/assets/sprites/story/rag/hoho_holding_book_idle_4.webp'
import hohoPortraitSrc from '@/assets/sprites/story/rag/hoho_holding_book_portrait.webp'
import { StoryCharacterDialogueLeft } from '@/features/story/shared/components/StoryCharacterDialogue'
import StoryDialoguePanel from '@/features/story/shared/components/StoryDialoguePanel'
import '@/features/story/shared/story.css'

import type { RagResidentProfile } from '../types'
import RagMissionFrame from './RagMissionFrame'

type RagStoryOpeningCloneScreenProps = {
  stepNumber: number
  residentProfile: RagResidentProfile
  onNext: () => void
}

type OpeningCharacter = {
  id: string
  className: string
  frames: string[]
  left: string
  bottom: string
  width: string
  zIndex: number
  aspectRatio: string
  durationMs: number
}

type OpeningCharacterStyle = CSSProperties & {
  '--rag-opening-character-left': string
  '--rag-opening-character-bottom': string
  '--rag-opening-character-width': string
  '--rag-opening-character-z-index': string
  '--rag-opening-character-aspect-ratio': string
}

type StoryCloneScene = {
  speaker?: '아이' | '호호'
  text: ReactNode
  showQuestion?: boolean
  showResidentCard?: boolean
  showStamp?: boolean
}

const OPENING_CHARACTERS: OpeningCharacter[] = [
  {
    id: 'cappy',
    className: 'rag-opening-cappy',
    frames: [cappyIdleFrame1Src, cappyIdleFrame2Src, cappyIdleFrame3Src, cappyIdleFrame4Src],
    left: '20%',
    bottom: '17%',
    width: '13.5%',
    zIndex: 4,
    aspectRatio: '177 / 339',
    durationMs: 1200,
  },
  {
    id: 'office-ai',
    className: 'rag-opening-office-ai',
    frames: [botIdleFrame1Src, botIdleFrame2Src, botIdleFrame3Src, botIdleFrame4Src],
    left: '35%',
    bottom: '32%',
    width: '10%',
    zIndex: 3,
    aspectRatio: '129 / 250',
    durationMs: 1200,
  },
  {
    id: 'hoho',
    className: 'rag-opening-hoho',
    frames: [hohoIdleFrame1Src, hohoIdleFrame2Src, hohoIdleFrame3Src, hohoIdleFrame4Src],
    left: '60%',
    bottom: '30%',
    width: '10.8%',
    zIndex: 3,
    aspectRatio: '158 / 306',
    durationMs: 1200,
  },
  {
    id: 'guide-ai',
    className: 'rag-opening-guide-ai',
    frames: [aiIdleFrame1Src, aiIdleFrame2Src, aiIdleFrame3Src, aiIdleFrame4Src],
    left: '65%',
    bottom: '24%',
    width: '11.6%',
    zIndex: 2,
    aspectRatio: '204 / 286',
    durationMs: 1200,
  },
]

function getScene(stepNumber: number): StoryCloneScene {
  if (stepNumber === 6) {
    return {
      speaker: '아이',
      text: (
        <>
          AI에 넣는 말 뒤에는 <span className="rag-story-keyword-red">근거</span>를 확인해야 해.
        </>
      ),
    }
  }

  if (stepNumber === 7) {
    return {
      speaker: '아이',
      text: (
        <>
          자료에 없으면, <span className="rag-story-keyword-red">무리해서</span> 말하는 건 더 위험할 때도 있어.
        </>
      ),
    }
  }

  if (stepNumber === 8 || stepNumber === 9) {
    return {
      speaker: '아이',
      text: (
        <>
          AI가 <span className="rag-story-keyword-red">정확하게 대답하려면</span> 가장 중요한 건 무엇일까?
        </>
      ),
      showQuestion: stepNumber === 9,
    }
  }

  if (stepNumber === 10) {
    return {
      speaker: '호호',
      text: '이제 진짜 주민으로 등록될 수 있어요',
    }
  }

  if (stepNumber === 11 || stepNumber === 12) {
    return {
      speaker: '호호',
      text: '이제 진짜 우리 마을 주민이에요?',
      showResidentCard: true,
      showStamp: stepNumber === 12,
    }
  }

  return {
    speaker: '아이',
    text: '이번에는 주민이 아니라, 진짜 자료를 두고 맞춰볼게!',
  }
}

function OpeningCharacterSprite({ character }: { character: OpeningCharacter }) {
  const [frameIndex, setFrameIndex] = useState(0)

  useEffect(() => {
    const frameDuration = Math.max(1, Math.round(character.durationMs / character.frames.length))
    const timer = window.setInterval(() => {
      setFrameIndex((previous) => (previous + 1) % character.frames.length)
    }, frameDuration)

    return () => window.clearInterval(timer)
  }, [character.durationMs, character.frames.length])

  const style: OpeningCharacterStyle = {
    '--rag-opening-character-left': character.left,
    '--rag-opening-character-bottom': character.bottom,
    '--rag-opening-character-width': character.width,
    '--rag-opening-character-z-index': String(character.zIndex),
    '--rag-opening-character-aspect-ratio': character.aspectRatio,
  }

  return (
    <div
      className={`rag-opening-character ${character.className}`}
      data-character-id={character.id}
      style={style}
      aria-hidden="true"
    >
      <div className="rag-opening-character-viewport">
        <img src={character.frames[frameIndex]} alt="" draggable="false" />
      </div>
    </div>
  )
}

function StoryCloneWorld() {
  return (
    <div className="rag-story-opening-world" aria-hidden="true">
      {OPENING_CHARACTERS.map((character) => (
        <OpeningCharacterSprite key={character.id} character={character} />
      ))}
    </div>
  )
}

function StoryCloneQuestion({ onNext }: { onNext: () => void }) {
  return (
    <div className="rag-story-choice-panel" role="group" aria-label="AI 답변에 가장 중요한 자료 선택">
      <button type="button" className="rag-story-choice-option" onClick={onNext}>
        <span>1</span>
        아무 정보나 많이 주기
      </button>
      <button type="button" className="rag-story-choice-option correct" onClick={onNext}>
        <span>2</span>
        정확한 자료를 주고 답하게 하기
      </button>
      <button type="button" className="rag-story-choice-option" onClick={onNext}>
        <span>3</span>
        AI가 스스로 상상해서 대답하게 하기
      </button>
    </div>
  )
}

function StoryCloneResidentCard({
  profile,
  showStamp,
}: {
  profile: RagResidentProfile
  showStamp: boolean
}) {
  return (
    <section className="rag-story-resident-book" aria-label="등록된 주민 카드">
      <img className="rag-story-resident-book-frame" src={bookCardSrc} alt="" draggable="false" />
      <img className="rag-story-resident-photo" src={playerImageSrc} alt="" draggable="false" />
      <strong>{profile.nickname || '플레이어'}</strong>
      <dl>
        <div>
          <dt>좋아하는 색</dt>
          <dd>{profile.favoriteColor}</dd>
        </div>
        <div>
          <dt>좋아하는 음식</dt>
          <dd>{profile.favoriteFood}</dd>
        </div>
      </dl>
      {showStamp ? <img className="rag-story-resident-stamp" src={choiceStampSrc} alt="등록 완료" /> : null}
    </section>
  )
}

function StoryCloneDialogue({
  scene,
  onNext,
}: {
  scene: StoryCloneScene
  onNext: () => void
}) {
  if (!scene.speaker) {
    return (
      <StoryDialoguePanel advanceLabel="다음" canAdvance onAdvance={onNext}>
        <div className="story-dialogue rag-story-opening-dialogue">
          <p className="story-dialogue-text">{scene.text}</p>
        </div>
      </StoryDialoguePanel>
    )
  }

  const portraitSrc = scene.speaker === '호호' ? hohoPortraitSrc : cappyPortraitSrc
  const portraitClassName = scene.speaker === '호호'
    ? 'rag-portrait rag-portrait-hoho'
    : 'rag-portrait rag-portrait-cappy'

  return (
    <StoryCharacterDialogueLeft
      characterName={scene.speaker}
      characterImageSrc={portraitSrc}
      portraitClassName={portraitClassName}
      advanceLabel="다음"
      canAdvance
      onAdvance={onNext}
    >
      <p className="story-dialogue-text">{scene.text}</p>
    </StoryCharacterDialogueLeft>
  )
}

export default function RagStoryOpeningCloneScreen({
  stepNumber,
  residentProfile,
  onNext,
}: RagStoryOpeningCloneScreenProps) {
  const scene = getScene(stepNumber)

  return (
    <RagMissionFrame
      title="마을사무소"
      world={<StoryCloneWorld />}
      dialogue={<StoryCloneDialogue scene={scene} onNext={onNext} />}
      mainClassName="rag-story-opening-main"
    >
      <div className="rag-story-opening-stage">
        {scene.showQuestion ? <StoryCloneQuestion onNext={onNext} /> : null}
        {scene.showResidentCard ? (
          <StoryCloneResidentCard profile={residentProfile} showStamp={Boolean(scene.showStamp)} />
        ) : null}
      </div>
    </RagMissionFrame>
  )
}
