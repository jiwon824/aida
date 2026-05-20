import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('StoryPrototypePage MNIST preview routing', () => {
  it('passes mnistStep preview state into the foreground MNIST panel', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('getMnistPreviewStep')
    expect(source).toContain('searchParams.get("mnistStep")')
    expect(source).toContain('const mnistPreviewStep')
    expect(source).toContain('previewStep={mnistPreviewStep ?? undefined}')
  })

  it('routes rag-s218 directly to the rag experience without the extra prompt scene', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('isDirectRagExperienceEntryScene')
    expect(source).toContain('moveToRagExperience()')
    expect(source).toContain('if (shouldMoveDirectlyToRagExperience) {')
    expect(source).not.toContain('isRagStoryHandoffScene')
  })

  it('keeps rag-s218 on the next label while preserving story-complete for other rag endings', () => {
    const source = readFileSync(__dirname + '/storyPrototypeRagTransition.ts', 'utf8')

    expect(source).toContain('isDirectRagExperienceEntryScene')
    expect(source).toContain("scenarioCode !== 'RAG'")
  })

  it('renders a dedicated rag skip action that completes RAG before jumping to ending', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('{isRagScenario ? (')
    expect(source).toContain('엔딩으로 건너뛰기')
    expect(source).toContain('resolveStorySkipDestination(')
    expect(source).toContain('"RAG"')
    expect(source).toContain('completeLearningScenario')
    expect(source).not.toContain('setShowRagSkipConfirm')
    expect(source).not.toContain('story-skip-confirm-dialog')
    expect(source).not.toContain('navigate("/rag")')
  })

  it('automatically reveals the first onboarding narration after the opening town beat', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('const ONBOARDING_OPENING_AUTO_ADVANCE_MS = 800')
    expect(source).toContain('entryMode !== "onboarding"')
    expect(source).toContain('scenarioCode !== "PET"')
    expect(source).toContain('resolvedScene.id !== "onboarding-s001"')
    expect(source).toContain('setSceneId("onboarding-s002")')
    expect(source).toContain('ONBOARDING_OPENING_AUTO_ADVANCE_MS')
  })

  it('plays the strange AI examples as visual cuts under one onboarding narration', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('getOnboardingVisualBeatSourceIds')
    expect(source).toContain('getOnboardingVisualBeatStepCount')
    expect(source).toContain('ONBOARDING_VISUAL_BEAT_AUTO_ADVANCE_MS')
    expect(source).toContain('const [onboardingVisualBeatIndex, setOnboardingVisualBeatIndex]')
    expect(source).toContain('setOnboardingVisualBeatIndex((currentIndex) =>')
    expect(source).toContain('visualSourceId={onboardingVisualBeatSourceId}')
  })

  it('keeps a fixed narration speaker label during onboarding visual cuts', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('내레이션')
    expect(source).toContain('body: onboardingVisualBeatNarration')
    expect(source).not.toContain('onboarding-narration-speaker')
  })

  it('wires the generic dialogue panel to the standard advance handler', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('<StoryDialoguePanel')
    expect(source).toContain('canAdvance={canAdvanceDialogue}')
    expect(source).toContain('advanceDisabled={!resolvedScene.nextSceneId && savingCompletion}')
    expect(source).toContain('onAdvance={handleStandardAdvance}')
  })

  it('matches Pet intro dialogue SFX when the standard dialogue advances', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('useSFX')
    expect(source).toContain('const { playSFX } = useSFX()')
    expect(source).toContain('playSFX("click", false, 0.5)')
  })

  it('plays village footsteps before leaving onboarding for the first place', () => {
    const pageSource = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')
    const sfxSource = readFileSync(__dirname + '/../shared/hooks/useSFX.ts', 'utf8')

    expect(pageSource).toContain('if (entryMode === "onboarding")')
    expect(pageSource).toContain('playSFX("village_footsteps", false, 1.0, { stopAfterMs: 1400 })')
    expect(sfxSource).toContain('village_footsteps: "/assets/audio/sfx_village_footsteps.mp3"')
  })

  it('keeps the last valid player character for story visuals when auth data is invalid temporarily', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('function isPlayerCharacterId(')
    expect(source).toContain('const [lastValidPlayerCharacterId, setLastValidPlayerCharacterId]')
    expect(source).toContain('user?.selectedCharacter?.characterId')
    expect(source).toContain('entryMode === "onboarding" &&')
    expect(source).toContain('const nextValidPlayerCharacterId =')
    expect(source).toContain('useEffect(() => {')
    expect(source).toContain('setLastValidPlayerCharacterId(nextValidPlayerCharacterId)')
    expect(source).toContain('}, [nextValidPlayerCharacterId])')
    expect(source).toContain('nextValidPlayerCharacterId ?? lastValidPlayerCharacterId')
    expect(source).not.toContain('selectedCharacterId={user?.selectedCharacter?.characterId}')
  })

  it('wires RAG story dialogue through the standard advance handler for click SFX', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('<RagStoryScenePanel')
    expect(source).toContain('onAdvance={handleStandardAdvance}')
  })

  it('plays the Cappy running SFX when the RAG Cappy transition starts', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('playSFX("cappy_running", false, 0.65, { stopAfterMs: RAG_S210_TO_S212_TRANSITION_MS })')
    expect(source).toContain('transitionSceneId: "rag-s211"')
    expect(source).toContain('nextState.type === "start-rag-cappy-transition"')
  })

  it('does not render a duplicate inline advance action inside character dialogue panels', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('renderDialogueExtras(false)')
    expect(source).toContain('showAdvanceAction && includeAdvanceAction')
  })

  it('keeps keyboard advance synced with the current onboarding visual cut', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('onboardingVisualBeatIndex,')
    expect(source).toContain('onboardingVisualBeatStepCount,')
  })

  it('plays the onboarding color-loss warning before advancing past it', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('const [playOnboardingColorLoss, setPlayOnboardingColorLoss]')
    expect(source).toContain('advanceOnboardingColorLossWarning')
    expect(source).toContain('resolvedScene.backgroundKey !== "townColorLoss"')
    expect(source).toContain('ONBOARDING_COLOR_LOSS_AUTO_ADVANCE_MS')
    expect(source).toContain('playColorLoss={playOnboardingColorLoss}')
  })

  it('starts onboarding bgm only after Cappy appears at the town entry', () => {
    const source = readFileSync(__dirname + '/StoryPrototypePage.tsx', 'utf8')

    expect(source).toContain('function shouldPlayOnboardingBgm(scene: StoryScene)')
    expect(source).toContain('sourceNumber >= 12')
    expect(source).toContain('shouldPlayOnboardingBgm(resolvedScene) ? <StoryOnboardingBgm /> : null')
  })
})
