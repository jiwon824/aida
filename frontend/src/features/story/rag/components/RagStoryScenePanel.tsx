import AiMissionFeedback from '@/components/guide/AiMissionFeedback'

import { isRagStoryHandoffScene } from '../../data/ragStory'
import type { StoryScene } from '../../types'
import type { StoryEntryMode } from '../../utils/storyCompletionAction'
import { getRagSpeakerDialogueConfig } from '../../utils/ragSpeakerDialogue'
import type { StoryProfileDraft } from '../../utils/storyProfileDraft'
import StoryChoice from '../../shared/components/StoryChoice'
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from '../../shared/components/StoryCharacterDialogue'
import StoryDialogue from '../../shared/components/StoryDialogue'
import StoryDialoguePanel from '../../shared/components/StoryDialoguePanel'
import RagStoryEvidenceCard from './RagStoryEvidenceCard'

/**
 * RAG 스토리 대화 패널에 필요한 입력값 모음입니다.
 *
 * React 컴포넌트는 보통 `props`라는 객체로 바깥 데이터를 전달받습니다.
 * 이 타입은 "이 패널이 화면을 그리기 위해 무엇을 받아야 하는지"를 먼저 문서처럼 보여줍니다.
 */
type RagStoryScenePanelProps = {
  scene: StoryScene
  storyProfile: StoryProfileDraft
  isEnding: boolean
  isTransitioningCappy?: boolean
  lastFeedback: string
  savingCompletion: boolean
  entryMode: StoryEntryMode
  onAdvance: () => void
  onMoveToRagExperience: () => void
  onSelectChoice: (choiceId: string) => void
}

/**
 * RAG 스토리 한 장면의 본문 패널을 렌더링합니다.
 *
 * 이 컴포넌트는 "현재 장면(scene)이 어떤 종류인지"를 보고 다음 중 하나를 선택합니다.
 * - 일반 대화 장면: 말풍선/대화 패널을 보여줍니다.
 * - 선택지가 있는 장면: 선택 버튼 목록을 붙여서 보여줍니다.
 * - 전용 UI 장면: 실제 체험 화면으로 넘어가기 전 안내용 플레이스홀더를 보여줍니다.
 *
 * 한글 대사와 주석이 많으므로 파일 저장 인코딩은 반드시 UTF-8을 유지해야 합니다.
 */
export default function RagStoryScenePanel({
  scene,
  storyProfile,
  isEnding,
  isTransitioningCappy = false,
  lastFeedback,
  savingCompletion,
  entryMode,
  onAdvance,
  onMoveToRagExperience,
  onSelectChoice,
}: RagStoryScenePanelProps) {
  if (isTransitioningCappy) return null
  /**
   * `placeholder`, `ui`, `interaction` 장면은
   * 일반 대화 본문 대신 "전용 UI로 이어진다"는 안내 블록을 보여줍니다.
   */
  const showPlaceholder = scene.placeholder || scene.kind === 'ui' || scene.kind === 'interaction'

  /**
   * 선택지가 없고 플레이스홀더도 아닐 때만
   * "다음으로 진행" 액션을 사용할 수 있습니다.
   */
  const canAdvanceDialogue = !scene.choices && !showPlaceholder

  /**
   * 마지막 장면인지, 온보딩 진입인지에 따라 버튼 문구를 바꿉니다.
   * 초심자 관점에서는 "상태에 따라 문자열을 계산한다" 정도로 이해하면 됩니다.
   */
  const advanceLabel = scene.nextSceneId ? '다음' : entryMode === 'onboarding' ? '마을로 이동하기' : '스토리 완료'

  /**
   * 마지막 장면을 저장 중일 때는 중복 클릭을 막기 위해 버튼을 잠급니다.
   */
  const advanceDisabled = !scene.nextSceneId && savingCompletion

  /**
   * 화자 이름(`scene.speaker`)을 기준으로
   * 어떤 캐릭터 말풍선을 쓸지 공통 유틸에서 가져옵니다.
   */
  const ragSpeakerDialogue = getRagSpeakerDialogueConfig('RAG', scene.speaker)

  /**
   * 선택지 장면, handoff 장면, 플레이스홀더 장면은
   * 별도의 흐름이 있으므로 기본 "다음" 버튼을 숨깁니다.
   */
  const showAdvanceAction = !scene.choices && !isRagStoryHandoffScene(scene.id) && !showPlaceholder

  /**
   * 예: `S248` -> `248`
   * 장면 번호를 숫자로 바꿔두면 "248 이상이면 근거 카드 표시" 같은 규칙을 쉽게 쓸 수 있습니다.
   */
  const sceneNumber = scene.sourceId ? Number(scene.sourceId.slice(1)) : Number.NaN

  /**
   * 엔딩 구간이면서 후반 장면 번호일 때만 근거 카드 UI를 추가로 노출합니다.
   */
  const showEvidenceCard = isEnding && !Number.isNaN(sceneNumber) && sceneNumber >= 248

  /**
   * 근거 카드가 붙으면 패널 높이가 더 필요하므로 확장용 CSS 클래스를 적용합니다.
   */
  const panelClassName = showEvidenceCard ? 'story-scene-dialogue-panel-expanded' : undefined

  /**
   * 실제 체험 UI가 아직 붙지 않은 장면들을 위한 임시 렌더 함수입니다.
   *
   * React에서는 JSX를 바로 return 해도 되지만,
   * 이렇게 함수를 나누면 조건 분기가 많아져도 본문을 읽기 쉬워집니다.
   */
  const renderPlaceholder = () => {
    if (scene.id === 'rag-s219') {
      return (
        <div className="story-placeholder">
          <strong>{scene.title}</strong>
          <p>{scene.body}</p>
          <span>이 장면은 전용 UI 블록으로 구성됩니다.</span>
          <div className="story-actions story-actions-inline">
            <button className="story-text-action" type="button" onClick={onAdvance}>
              개발용으로 건너뛰기
            </button>
          </div>
        </div>
      )
    }

    if (isRagStoryHandoffScene(scene.id)) {
      return (
        <div className="story-placeholder">
          <strong>{scene.title}</strong>
          <p>{scene.body}</p>
          <span>자료 카드 선택 체험은 RAG 페이지에서 이어집니다.</span>
          <div className="story-actions story-actions-inline">
            <button className="story-text-action" type="button" onClick={onMoveToRagExperience}>
              체험하러 가기
            </button>
          </div>
        </div>
      )
    }

    if (scene.sourceId === 'S258') {
      return (
        <div className="story-placeholder">
          <strong>{scene.title}</strong>
          <p>{scene.body}</p>
          <span>정답은 다음 장면에서 정리됩니다.</span>
        </div>
      )
    }

    return (
      <div className="story-placeholder">
        <strong>{scene.title}</strong>
        <p>{scene.body}</p>
        <span>이 장면은 전용 UI 블록으로 구성됩니다.</span>
      </div>
    )
  }

  /**
   * 엔딩 구간에서만 플레이어 프로필 기반 근거 카드를 보여줍니다.
   * 조건이 맞지 않으면 `null`을 반환하는데,
   * React에서 `null`은 "아무것도 렌더링하지 않음"을 뜻합니다.
   */
  const renderEvidenceCard = () => {
    if (!showEvidenceCard) return null

    return <RagStoryEvidenceCard profile={storyProfile} />
  }

  /**
   * 장면 본문입니다.
   * - 플레이스홀더 장면: 안내 블록
   * - 일반 장면: 공통 대화 컴포넌트
   */
  const dialogueBody = showPlaceholder ? renderPlaceholder() : <StoryDialogue scene={scene} showSpeaker={!ragSpeakerDialogue} />

  /**
   * 본문 아래에 붙는 부가 요소들입니다.
   * JSX 조각(`<>...</>`)을 사용하면 불필요한 wrapper `div` 없이 여러 요소를 묶을 수 있습니다.
   */
  const dialogueExtras = (
    <>
      {renderEvidenceCard()}
      {lastFeedback && scene.kind === 'result' ? (
        <AiMissionFeedback tone="hint" label="선택 결과">
          {lastFeedback}
        </AiMissionFeedback>
      ) : null}
      {scene.choices ? <StoryChoice choices={scene.choices} onSelect={onSelectChoice} /> : null}
    </>
  )

  /**
   * 특정 화자가 정해진 대사 장면이면 좌/우 캐릭터 전용 레이아웃을 사용합니다.
   * 그렇지 않으면 아래의 기본 `StoryDialoguePanel`로 내려갑니다.
   */
  if (scene.kind === 'dialogue' && ragSpeakerDialogue && !showPlaceholder) {
    /**
     * 좌측/우측 캐릭터 말풍선 컴포넌트가 공통으로 쓰는 값만 모아둔 객체입니다.
     * 중복 props를 줄이면 두 분기(left/right)를 더 단순하게 유지할 수 있습니다.
     */
    const dialogueProps = {
      characterName: ragSpeakerDialogue.characterName,
      characterImageSrc: ragSpeakerDialogue.characterImageSrc,
      portraitClassName: ragSpeakerDialogue.portraitClassName,
      advanceDisabled,
      advanceLabel: showAdvanceAction ? advanceLabel : undefined,
      canAdvance: canAdvanceDialogue,
      panelClassName,
      onAdvance,
    }

    if (ragSpeakerDialogue.position === 'left') {
      return (
        <StoryCharacterDialogueLeft {...dialogueProps}>
          {dialogueBody}
          {dialogueExtras}
        </StoryCharacterDialogueLeft>
      )
    }

    return (
      <StoryCharacterDialogueRight {...dialogueProps}>
        {dialogueBody}
        {dialogueExtras}
      </StoryCharacterDialogueRight>
    )
  }

  /**
   * 공통 패널 렌더링 경로입니다.
   * 캐릭터 전용 레이아웃 조건에 걸리지 않는 장면은 모두 여기로 모입니다.
   */
  return (
    <StoryDialoguePanel
      advanceDisabled={advanceDisabled}
      advanceLabel={showAdvanceAction ? advanceLabel : undefined}
      canAdvance={canAdvanceDialogue}
      className={panelClassName}
      onAdvance={onAdvance}
    >
      {dialogueBody}
      {dialogueExtras}
    </StoryDialoguePanel>
  )
}
