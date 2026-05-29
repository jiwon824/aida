/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import { ApiError, checkNicknameAvailability, signup } from "@/api/auth";
import {
  completeLearningScenario,
  fetchLearningScenarioProgress,
} from "@/api/learningScenarios";
import { saveRagUserCard } from "@/api/rag";
import AiMissionFeedback from "@/components/guide/AiMissionFeedback";
import { useBgm } from "@/features/audio/BgmProvider";
import {
  getStoryBgmKey,
  type StoryScenarioBgmKey,
} from "@/features/audio/storyBgm";
import { useSFX } from "@/features/story/shared/hooks/useSFX";
import { isLocalDevAuthHost } from "@/features/auth/utils/devAuth";
import {
  AUTH_NICKNAME_MAX_LENGTH,
  getAuthNicknameValidationMessage,
  getPinValidationMessage,
  limitAuthNicknameInput,
} from "@/features/auth/utils/authForm";
import { useAuth } from "@/hooks/useAuth";
import {
  getMnistDiscoveryHandwritingPhase,
  isMnistCorrectFeedbackScene,
  isMnistCorrectOverlayScene,
  isMnistMiniChoiceScene,
  isMnistStoryInteractionScene,
  isMnistWrongFeedbackScene,
  isMnistWrongOverlayScene,
} from "../mnist/mnistStory";
import MnistCorrectFeedbackScene from "../mnist/components/MnistCorrectFeedbackScene";
import MnistMiniChoiceScene from "../mnist/components/MnistMiniChoiceScene";
import MnistWrongFeedbackScene from "../mnist/components/MnistWrongFeedbackScene";
import OnboardingStoryVisual from "../intro/components/OnboardingStoryVisual";
import {
  ONBOARDING_COLOR_LOSS_AUTO_ADVANCE_MS,
  ONBOARDING_VISUAL_BEAT_AUTO_ADVANCE_MS,
  getOnboardingVisualBeatSourceIds,
  getOnboardingVisualBeatNarration,
  getOnboardingVisualBeatStepCount,
  shouldRenderOnboardingSceneAsVisualBeat,
} from "../intro/onboardingVisualLayout";
import type { StoryScene } from "../types";
import MnistStoryScenePanel, {
  type MnistStoryPreviewStep,
} from "../mnist/components/MnistStoryScenePanel";
import MnistStoryVisual from "../mnist/components/MnistStoryVisual";
import RagStoryScenePanel from "../rag/components/RagStoryScenePanel";
import RagStoryVisual from "../rag/components/RagStoryVisual";
import {
  RAG_S210_TO_S212_TRANSITION_MS,
  type RagCappyTransitionState,
} from "../rag/utils/ragStoryTransition";
import {
  getNextStoryPrototypeState,
  isDirectRagExperienceEntryScene,
  getStoryPrototypeAdvanceLabel,
  getStoryPrototypeKeyboardAdvanceState,
} from "./storyPrototypeRagTransition";
import StoryChoice from "../shared/components/StoryChoice";
import {
  StoryCharacterDialogueLeft,
  StoryCharacterDialogueRight,
} from "../shared/components/StoryCharacterDialogue";
import StoryDialogue from "../shared/components/StoryDialogue";
import StoryDialoguePanel from "../shared/components/StoryDialoguePanel";
import StoryMiniGameShell from "../shared/components/StoryMiniGameShell";
import StorySceneFrame from "../shared/components/StorySceneFrame";
import StorySkipButton from "../shared/components/StorySkipButton";
import StoryHomeButton from "../shared/components/StoryHomeButton";
import { getOnboardingRegistrationStep } from "../data/onboardingStory";
import { type StoryEntryMode } from "../utils/storyCompletionAction";
import { resolveStoryCompletionDestination } from "../utils/storyCompletionDestination";
import { getStoryPrototypeRedirect } from "../utils/storyRoutePath";
import {
  type StoryProfileDraft,
  loadStoryProfileDraft,
  saveStoryProfileDraft,
} from "../utils/storyProfileDraft";
import {
  getInitialSceneIdForScenario,
  getNextSceneIdForScenario,
  getSceneForScenario,
} from "../utils/storySceneRegistry";
import { getStorySpeakerDialogueConfig } from "../utils/storySpeakerDialogue";
import { resolveStoryScenario } from "../utils/storyScenario";
import { shouldAdvanceStoryFromKeyboard } from "../utils/storyAdvanceInput";
import { resolveStorySkipDestination } from "../utils/storySkipNavigation";
import type { LearningScenarioCode } from "../utils/storyProgress";
import {
  getOnboardingPlayerAssets,
  ONBOARDING_PLAYER_CHARACTER_IDS,
  type PlayerCharacterId,
} from "../utils/playerCharacterAssets";

import "../shared/story.css";
import "../intro/story-intro.css";
import "../pet/story-pet.css";
import "../mnist/story-mnist.css";
import "../rag/story-rag.css";
import "../ending/story-ending.css";

type StoryPrototypePageProps = {
  entryMode?: StoryEntryMode;
};

function StoryScenarioBgm({
  scenarioCode,
}: {
  scenarioCode: LearningScenarioCode;
}) {
  const bgmKey = getStoryBgmKey(scenarioCode);

  if (!bgmKey) return null;

  return <StoryScenarioBgmTrack bgmKey={bgmKey} />;
}

function StoryScenarioBgmTrack({ bgmKey }: { bgmKey: StoryScenarioBgmKey }) {
  useBgm(bgmKey);
  return null;
}

function StoryOnboardingBgm() {
  useBgm("intro2");
  return null;
}

function shouldPlayOnboardingBgm(scene: StoryScene) {
  const sourceId = scene.sourceId ?? scene.id;
  if (!sourceId.startsWith("S")) return false;

  const sourceNumber = Number(sourceId.slice(1));
  return Number.isFinite(sourceNumber) && sourceNumber >= 12;
}

type StoryRegistrationForm = {
  nickname: string;
  password: string;
  passwordConfirm: string;
  favoriteColor: string;
  favoriteFood: string;
  selectedCharacterId: number;
};

const DEFAULT_ONBOARDING_SELECTED_CHARACTER_ID = 1;
const ONBOARDING_UNKNOWN_NICKNAME = "???";

const initialRegistrationForm: StoryRegistrationForm = {
  nickname: "",
  password: "",
  passwordConfirm: "",
  favoriteColor: "",
  favoriteFood: "",
  selectedCharacterId: DEFAULT_ONBOARDING_SELECTED_CHARACTER_ID,
};

function isPlayerCharacterId(
  characterId: number | null | undefined,
): characterId is PlayerCharacterId {
  return characterId === 1 || characterId === 2;
}

const canBypassRegistration =
  import.meta.env.DEV &&
  typeof window !== "undefined" &&
  isLocalDevAuthHost(window.location.hostname);

const INITIAL_RAG_CAPPY_TRANSITION: RagCappyTransitionState = {
  active: false,
  transitionSceneId: null,
  targetSceneId: null,
};

const RAG_INTRO_OPENING_AUTO_ADVANCE_MS = 3500;
const RAG_OFFICE_AI_BOOK_AUTO_ADVANCE_MS = 3000;
const RAG_CAPPY_ARRIVED_AUTO_ADVANCE_MS = 1000;
const ONBOARDING_OPENING_AUTO_ADVANCE_MS = 800;

function normalizeScenarioCode(
  value: string | undefined,
): LearningScenarioCode | null {
  const normalized = value?.trim().toUpperCase();

  if (normalized === "PET" || normalized === "MNIST" || normalized === "RAG") {
    return normalized;
  }

  return null;
}

function getMnistPreviewStep(
  searchParams: URLSearchParams,
): MnistStoryPreviewStep | null {
  const step = searchParams.get("mnistStep");

  if (
    step === "ready-to-train" ||
    step === "augmenting" ||
    step === "test-draw" ||
    step === "test-result"
  ) {
    return step;
  }

  return null;
}

function replaceStoryTokens(value: string, profile: StoryProfileDraft) {
  return value
    .replaceAll("[닉네임]", profile.nickname)
    .replaceAll("[좋아하는 색]", profile.favoriteColor)
    .replaceAll("[좋아하는 음식]", profile.favoriteFood);
}

function applyStoryProfile(
  scene: StoryScene,
  profile: StoryProfileDraft,
): StoryScene {
  return {
    ...scene,
    title: replaceStoryTokens(scene.title, profile),
    body: replaceStoryTokens(scene.body, profile),
    mission: scene.mission
      ? replaceStoryTokens(scene.mission, profile)
      : undefined,
  };
}

export default function StoryPrototypePage({
  entryMode = "authenticated",
}: StoryPrototypePageProps) {
  const navigate = useNavigate();
  const { scenarioCode: scenarioParam, phase: phaseParam } = useParams();
  const [searchParams] = useSearchParams();
  const { user, login, loginAsDevUser } = useAuth();
  const requestedScenarioCode = normalizeScenarioCode(scenarioParam);
  const mnistPreviewStep =
    requestedScenarioCode === "MNIST"
      ? getMnistPreviewStep(searchParams)
      : null;
  const mnistPreviewSceneId =
    requestedScenarioCode === "MNIST" &&
    searchParams.get("mnistDiscovery") === "pad-intro"
      ? "mnist-s134"
      : requestedScenarioCode === "MNIST" &&
          searchParams.get("mnistDiscovery") === "write-test"
        ? "mnist-s135"
        : requestedScenarioCode === "MNIST" &&
            searchParams.get("mnistScene") === "mnist-s133"
          ? "mnist-s133"
          : requestedScenarioCode === "MNIST" && mnistPreviewStep
            ? "mnist-interaction"
            : null;
  const ragPhase =
    phaseParam === "complete"
      ? "complete"
      : searchParams.get("phase") === "ending"
        ? "complete"
        : "intro";
  const [scenarioCode, setScenarioCode] = useState<LearningScenarioCode>(
    requestedScenarioCode ?? "PET",
  );
  const [loadingScenario, setLoadingScenario] = useState(
    entryMode === "authenticated" && requestedScenarioCode === null,
  );
  const [savingCompletion, setSavingCompletion] = useState(false);
  // 다음 스토리가 이미 완료된 경험이 있을 때, 진행/홈 선택을 위한 다이얼로그 목적지.
  const [nextStoryReplayDestination, setNextStoryReplayDestination] = useState<string | null>(null);
  const [sceneId, setSceneId] = useState(
    mnistPreviewSceneId ??
      getInitialSceneIdForScenario(requestedScenarioCode ?? "PET", ragPhase),
  );
  const [mnistDiscoveryResultDigit, setMnistDiscoveryResultDigit] = useState<
    number | null
  >(null);
  const [mnistDiscoveryDrawingDataUrl, setMnistDiscoveryDrawingDataUrl] =
    useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = useState("");
  const [registrationForm, setRegistrationForm] = useState(
    initialRegistrationForm,
  );
  const [registrationError, setRegistrationError] = useState("");
  const [storyProfile, setStoryProfile] = useState<StoryProfileDraft>(() =>
    loadStoryProfileDraft(),
  );
  const [ragCappyTransition, setRagCappyTransition] =
    useState<RagCappyTransitionState>(INITIAL_RAG_CAPPY_TRANSITION);
  const [onboardingVisualBeatIndex, setOnboardingVisualBeatIndex] = useState(0);
  const [playOnboardingColorLoss, setPlayOnboardingColorLoss] = useState(false);
  const [lastValidPlayerCharacterId, setLastValidPlayerCharacterId] =
    useState<PlayerCharacterId>(DEFAULT_ONBOARDING_SELECTED_CHARACTER_ID);
  const { playSFX } = useSFX();

  const scene = getSceneForScenario(scenarioCode, sceneId);
  const resolvedScene = useMemo(
    () => applyStoryProfile(scene, storyProfile),
    [scene, storyProfile],
  );
  const registrationStep =
    entryMode === "onboarding"
      ? getOnboardingRegistrationStep(resolvedScene.id)
      : null;
  const isMnistDiscoveryPreview =
    requestedScenarioCode === "MNIST" && searchParams.has("mnistDiscovery");
  const isOnboardingVisualBeat =
    entryMode === "onboarding" &&
    shouldRenderOnboardingSceneAsVisualBeat(resolvedScene);
  const onboardingVisualBeatNarration =
    entryMode === "onboarding"
      ? getOnboardingVisualBeatNarration(
          resolvedScene,
          onboardingVisualBeatIndex,
        )
      : null;
  const onboardingVisualBeatSourceIds = useMemo(
    () =>
      entryMode === "onboarding"
        ? getOnboardingVisualBeatSourceIds(resolvedScene)
        : [],
    [entryMode, resolvedScene],
  );
  const onboardingVisualBeatSourceId =
    onboardingVisualBeatSourceIds[
      Math.min(
        onboardingVisualBeatIndex,
        Math.max(0, onboardingVisualBeatSourceIds.length - 1),
      )
    ] ?? onboardingVisualBeatSourceIds[0];
  const onboardingVisualBeatStepCount =
    entryMode === "onboarding"
      ? getOnboardingVisualBeatStepCount(resolvedScene)
      : onboardingVisualBeatSourceIds.length;
  const showDialoguePanel =
    resolvedScene.kind !== "stage" || Boolean(onboardingVisualBeatNarration);
  const isRagScenario = scenarioCode === "RAG";
  const isTransitioningRagCappy = ragCappyTransition.active;
  const isMnistScenario = scenarioCode === "MNIST";
  const isRagEnding = isRagScenario && ragPhase === "complete";
  const mnistDiscoveryPhase = isMnistScenario
    ? getMnistDiscoveryHandwritingPhase(resolvedScene.id)
    : null;
  const mnistVisualDiscoveryPhase =
    mnistDiscoveryPhase ??
    (isMnistScenario &&
    resolvedScene.id === "mnist-s137" &&
    mnistDiscoveryResultDigit !== null
      ? "result"
      : null);
  const isMnistDiscoveryScene = mnistDiscoveryPhase !== null;
  const showPlaceholder =
    resolvedScene.placeholder ||
    resolvedScene.kind === "ui" ||
    resolvedScene.kind === "interaction";
  const validUserPlayerCharacterId = isPlayerCharacterId(
    user?.selectedCharacter?.characterId,
  )
    ? user.selectedCharacter.characterId
    : null;
  const validOnboardingPlayerCharacterId =
    entryMode === "onboarding" &&
    isPlayerCharacterId(registrationForm.selectedCharacterId)
      ? registrationForm.selectedCharacterId
      : null;
  const nextValidPlayerCharacterId =
    validUserPlayerCharacterId ?? validOnboardingPlayerCharacterId;

  const selectedPlayerCharacterId =
    nextValidPlayerCharacterId ?? lastValidPlayerCharacterId;

  useEffect(() => {
    if (nextValidPlayerCharacterId) {
      setLastValidPlayerCharacterId(nextValidPlayerCharacterId);
    }
  }, [nextValidPlayerCharacterId]);
  const canAdvanceDialogue =
    isOnboardingVisualBeat ||
    (!isMnistDiscoveryScene &&
      !registrationStep &&
      !resolvedScene.choices &&
      !showPlaceholder &&
      !isTransitioningRagCappy);
  const redirectTo = !loadingScenario
    ? getStoryPrototypeRedirect({
        entryMode,
        requestedScenarioCode,
        resolvedScenarioCode: scenarioCode,
      })
    : null;
  const skipSource =
    entryMode === "onboarding"
      ? "onboarding"
      : isMnistScenario
        ? "MNIST"
        : null;
  const skipTargetLabel =
    entryMode === "onboarding"
      ? "동물 유치원으로 건너뛰기"
      : isMnistScenario
        ? "마을사무소로 건너뛰기"
        : null;

  const loadScenario = useCallback(() => {
    if (requestedScenarioCode) {
      setScenarioCode(requestedScenarioCode);
      setLoadingScenario(false);
      return () => {};
    }

    let alive = true;

    queueMicrotask(() => {
      if (alive) setLoadingScenario(entryMode === "authenticated");
    });

    void resolveStoryScenario(entryMode, fetchLearningScenarioProgress)
      .then((state) => {
        if (!alive) return;

        if (state.redirectTo) {
          navigate(state.redirectTo, { replace: true });
          return;
        }

        if (state.scenarioCode) {
          setScenarioCode(state.scenarioCode);
        }
      })
      .finally(() => {
        if (alive) setLoadingScenario(false);
      });

    return () => {
      alive = false;
    };
  }, [entryMode, navigate, requestedScenarioCode]);

  useEffect(() => {
    const cleanup = loadScenario();
    return cleanup;
  }, [loadScenario]);

  useEffect(() => {
    const nextSceneId =
      mnistPreviewSceneId ??
      getInitialSceneIdForScenario(
        requestedScenarioCode ?? scenarioCode,
        ragPhase,
      );
    setSceneId(nextSceneId);
    setLastFeedback("");
    setMnistDiscoveryResultDigit(null);
    setMnistDiscoveryDrawingDataUrl(null);
    setRagCappyTransition(INITIAL_RAG_CAPPY_TRANSITION);
  }, [mnistPreviewSceneId, ragPhase, requestedScenarioCode, scenarioCode]);

  useEffect(() => {
    setOnboardingVisualBeatIndex(0);
    setPlayOnboardingColorLoss(false);
  }, [resolvedScene.id]);

  useEffect(() => {
    if (!isTransitioningRagCappy || !ragCappyTransition.targetSceneId)
      return undefined;

    const timer = window.setTimeout(() => {
      setSceneId(ragCappyTransition.targetSceneId ?? "rag-s212");
      setRagCappyTransition(INITIAL_RAG_CAPPY_TRANSITION);
    }, RAG_S210_TO_S212_TRANSITION_MS + RAG_CAPPY_ARRIVED_AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isTransitioningRagCappy, ragCappyTransition.targetSceneId]);

  useEffect(() => {
    const loadedDraft = loadStoryProfileDraft();
    const nextDraft = {
      ...loadedDraft,
      nickname:
        user?.nickname?.trim() ||
        (entryMode === "onboarding" ? ONBOARDING_UNKNOWN_NICKNAME : loadedDraft.nickname),
    };

    setStoryProfile(nextDraft);
    saveStoryProfileDraft(nextDraft);
  }, [entryMode, user?.nickname]);

  const goNext = () => {
    const nextSceneId = getNextSceneIdForScenario(
      scenarioCode,
      resolvedScene.id,
    );
    if (nextSceneId) setSceneId(nextSceneId);
  };

  const advanceOnboardingVisualBeat = () => {
    if (onboardingVisualBeatStepCount <= 1) return false;
    if (onboardingVisualBeatIndex >= onboardingVisualBeatStepCount - 1) {
      return false;
    }

    setOnboardingVisualBeatIndex((currentIndex) =>
      Math.min(currentIndex + 1, onboardingVisualBeatStepCount - 1),
    );
    return true;
  };

  const advanceOnboardingColorLossWarning = () => {
    if (entryMode !== "onboarding") return false;
    if (registrationStep) return false;
    if (resolvedScene.backgroundKey !== "townColorLoss") return false;

    setPlayOnboardingColorLoss(true);
    return true;
  };

  useEffect(() => {
    if (!playOnboardingColorLoss) return undefined;
    if (resolvedScene.backgroundKey !== "townColorLoss") return undefined;

    const timer = window.setTimeout(() => {
      goNext();
    }, ONBOARDING_COLOR_LOSS_AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [playOnboardingColorLoss, resolvedScene.backgroundKey, resolvedScene.id]);

  useEffect(() => {
    if (
      onboardingVisualBeatStepCount <= 1 ||
      onboardingVisualBeatIndex >= onboardingVisualBeatStepCount - 1
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setOnboardingVisualBeatIndex((currentIndex) =>
        Math.min(currentIndex + 1, onboardingVisualBeatStepCount - 1),
      );
    }, ONBOARDING_VISUAL_BEAT_AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [onboardingVisualBeatIndex, onboardingVisualBeatStepCount]);

  useEffect(() => {
    if (
      entryMode !== "onboarding" ||
      scenarioCode !== "PET" ||
      resolvedScene.id !== "onboarding-s001"
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSceneId("onboarding-s002");
    }, ONBOARDING_OPENING_AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [entryMode, scenarioCode, resolvedScene.id]);

  useEffect(() => {
    if (
      !isRagScenario ||
      ragPhase !== "intro" ||
      resolvedScene.id !== "rag-s191"
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSceneId("rag-s192");
    }, RAG_INTRO_OPENING_AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isRagScenario, ragPhase, resolvedScene.id]);

  useEffect(() => {
    if (
      !isRagScenario ||
      ragPhase !== "intro" ||
      resolvedScene.id !== "rag-s197"
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSceneId("rag-s198");
    }, RAG_OFFICE_AI_BOOK_AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isRagScenario, ragPhase, resolvedScene.id]);

  useEffect(() => {
    if (
      !isRagScenario ||
      ragPhase !== "intro" ||
      isTransitioningRagCappy ||
      resolvedScene.id !== "rag-s209"
    ) {
      return;
    }

    playSFX("cappy_running", false, 0.65, { stopAfterMs: RAG_S210_TO_S212_TRANSITION_MS });
    setRagCappyTransition({
      active: true,
      transitionSceneId: "rag-s211",
      targetSceneId: "rag-s212",
    });
    setSceneId("rag-s211");
  }, [isRagScenario, ragPhase, resolvedScene.id, isTransitioningRagCappy]);

  useEffect(() => {
    if (
      !isRagScenario ||
      ragPhase !== "intro" ||
      isTransitioningRagCappy ||
      resolvedScene.id !== "rag-s211"
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSceneId("rag-s212");
    }, RAG_CAPPY_ARRIVED_AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isRagScenario, ragPhase, resolvedScene.id, isTransitioningRagCappy]);

  useEffect(() => {
    if (
      !isRagScenario ||
      ragPhase !== "intro" ||
      resolvedScene.id !== "rag-s214"
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSceneId("rag-s215");
    }, RAG_CAPPY_ARRIVED_AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isRagScenario, ragPhase, resolvedScene.id]);

  const updateRegistrationField = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setRegistrationForm((previous) => ({
      ...previous,
      [name]: name === "nickname" ? limitAuthNicknameInput(value) : value,
    }));
  };

  const selectRegistrationCharacter = (selectedCharacterId: PlayerCharacterId) => {
    setRegistrationForm((previous) => ({
      ...previous,
      selectedCharacterId,
    }));
  };

  const continueNicknameStep = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRegistrationError("");

    const nicknameMessage = getAuthNicknameValidationMessage(
      registrationForm.nickname,
    );
    if (nicknameMessage) {
      setRegistrationError(nicknameMessage);
      return;
    }

    try {
      const response = await checkNicknameAvailability(
        registrationForm.nickname.trim(),
      );
      if (!response.available) {
        setRegistrationError("이미 사용 중인 닉네임입니다.");
        return;
      }
    } catch (error) {
      setRegistrationError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "닉네임을 확인할 수 없습니다.",
      );
      return;
    }

    const profileDraft = {
      ...storyProfile,
      nickname: registrationForm.nickname.trim(),
    };

    setStoryProfile(profileDraft);
    saveStoryProfileDraft(profileDraft);

    if (resolvedScene.id === "onboarding-s029") {
      setSceneId("onboarding-s033");
      return;
    }

    goNext();
  };

  const continuePasswordStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRegistrationError("");

    const pinMessage = getPinValidationMessage(registrationForm.password);
    if (pinMessage) {
      setRegistrationError(pinMessage);
      return;
    }

    if (registrationForm.password !== registrationForm.passwordConfirm) {
      setRegistrationError("비밀번호 확인이 일치하지 않아요.");
      return;
    }

    if (resolvedScene.id === "onboarding-s035") {
      setSceneId("onboarding-s037");
      return;
    }

    goNext();
  };

  const continuePreferenceStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRegistrationError("");

    if (!registrationForm.favoriteColor.trim()) {
      setRegistrationError("좋아하는 색깔을 적어 주세요.");
      return;
    }

    if (!registrationForm.favoriteFood.trim()) {
      setRegistrationError("좋아하는 음식을 적어 주세요.");
      return;
    }

    const profileDraft = {
      ...storyProfile,
      favoriteColor: registrationForm.favoriteColor.trim(),
      favoriteFood: registrationForm.favoriteFood.trim(),
    };

    saveStoryProfileDraft(profileDraft);
    setStoryProfile(profileDraft);
    goNext();
  };

  const bypassRegistrationStep = () => {
    setRegistrationError("");
    goNext();
  };

  const selectChoice = (choiceId: string) => {
    const choice = resolvedScene.choices?.find((item) => item.id === choiceId);
    const nextSceneId = choice?.nextSceneId ?? null;
    if (!nextSceneId) return;

    setLastFeedback(choice?.feedback ?? "");
    setSceneId(nextSceneId);
  };

  const moveToRagExperience = () => {
    navigate("/rag?fromStory=1", { replace: true });
  };

  const shouldMoveDirectlyToRagExperience = isDirectRagExperienceEntryScene({
    scenarioCode,
    scene: resolvedScene,
  });

  const handleStandardAdvance = () => {
    playSFX("click", false, 0.5);

    if (shouldMoveDirectlyToRagExperience) {
      moveToRagExperience();
      return;
    }

    if (advanceOnboardingVisualBeat()) return;
    if (advanceOnboardingColorLossWarning()) return;

    if (resolvedScene.nextSceneId) {
      goNext();
      return;
    }

    if (entryMode === "onboarding") {
      playSFX("village_footsteps", false, 1.0, { stopAfterMs: 1400 });
    }
    void finishStory();
  };

  const finishStory = async () => {
    if (savingCompletion) return;

    setSavingCompletion(true);

    if (entryMode === "onboarding") {
      setRegistrationError("");

      const hasIncompleteRegistration =
        !registrationForm.nickname.trim() ||
        !registrationForm.password ||
        registrationForm.password !== registrationForm.passwordConfirm ||
        !registrationForm.favoriteColor.trim() ||
        !registrationForm.favoriteFood.trim();

      if (canBypassRegistration && hasIncompleteRegistration) {
        loginAsDevUser();
        navigate("/story", { replace: true });
        return;
      }

      try {
        const profileDraft = {
          ...storyProfile,
          nickname: registrationForm.nickname.trim() || storyProfile.nickname,
          favoriteColor: registrationForm.favoriteColor.trim(),
          favoriteFood: registrationForm.favoriteFood.trim(),
        };

        saveStoryProfileDraft(profileDraft);
        setStoryProfile(profileDraft);

        await signup({
          nickname: registrationForm.nickname.trim(),
          password: registrationForm.password,
          passwordConfirm: registrationForm.passwordConfirm,
          selectedCharacterId: registrationForm.selectedCharacterId,
        });
        await login(
          registrationForm.nickname.trim(),
          registrationForm.password,
        );
        await saveRagUserCard({
          favoriteColor: profileDraft.favoriteColor,
          favoriteFood: profileDraft.favoriteFood,
        });
        navigate("/story", { replace: true });
      } catch (error) {
        setRegistrationError(
          error instanceof ApiError
            ? error.message
            : error instanceof Error
              ? error.message
              : "회원가입을 완료하지 못했어요.",
        );
        setSavingCompletion(false);
      }

      return;
    }

    const { destination, nextScenarioAlreadyCompleted } =
      await resolveStoryCompletionDestination(
        entryMode,
        scenarioCode,
        completeLearningScenario,
        fetchLearningScenarioProgress,
      );

    if (entryMode === "authenticated" && destination === "/story") {
      setLastFeedback("");
      setSavingCompletion(false);
      loadScenario();
      return;
    }

    // 이미 완료한 적 있는 다음 스토리로 이어지는 경우(엔딩 제외),
    // 사용자에게 "계속 진행 vs 홈으로 가기" 선택 다이얼로그를 띄운다.
    if (
      entryMode === "authenticated" &&
      nextScenarioAlreadyCompleted &&
      destination !== "/story/ending"
    ) {
      setSavingCompletion(false);
      setNextStoryReplayDestination(destination);
      return;
    }

    navigate(destination, { replace: entryMode === "authenticated" });
  };

  const advanceStory = (predictedDigit?: number, drawingDataUrl?: string) => {
    if (shouldMoveDirectlyToRagExperience) {
      moveToRagExperience();
      return;
    }

    if (advanceOnboardingVisualBeat()) return;
    if (advanceOnboardingColorLossWarning()) return;

    const nextState = getNextStoryPrototypeState({
      scenarioCode,
      scene: resolvedScene,
      isTransitioningRagCappy,
    });

    if (nextState.type === "ignore") return;

    if (typeof predictedDigit === "number") {
      setMnistDiscoveryResultDigit(predictedDigit);
    }
    if (drawingDataUrl) {
      setMnistDiscoveryDrawingDataUrl(drawingDataUrl);
    }

    if (nextState.type === "start-rag-cappy-transition") {
      playSFX("cappy_running", false, 0.65, { stopAfterMs: RAG_S210_TO_S212_TRANSITION_MS });
      setRagCappyTransition({
        active: true,
        transitionSceneId: nextState.transitionSceneId,
        targetSceneId: nextState.targetSceneId,
      });
      setSceneId(nextState.transitionSceneId);
      return;
    }

    if (nextState.type === "advance-to-next-scene") {
      goNext();
      return;
    }

    if (nextState.type === "finish-story") {
      void finishStory();
    }
  };

  const sceneVisual = isRagScenario ? (
    <RagStoryVisual
      scene={resolvedScene}
      cappyTransition={ragCappyTransition}
      selectedCharacterId={selectedPlayerCharacterId}
    />
  ) : isMnistScenario && isMnistCorrectOverlayScene(resolvedScene.id) ? (
    <>
      <MnistStoryVisual
        scene={resolvedScene}
        discoveryResultDigit={mnistDiscoveryResultDigit}
        discoveryDrawingDataUrl={mnistDiscoveryDrawingDataUrl}
        discoveryShowAction={false}
        selectedCharacterId={selectedPlayerCharacterId}
        onDiscoveryComplete={advanceStory}
      />
      <MnistCorrectFeedbackScene overlay />
    </>
  ) : isMnistScenario && isMnistWrongOverlayScene(resolvedScene.id) ? (
    <>
      <MnistStoryVisual
        scene={resolvedScene}
        discoveryResultDigit={mnistDiscoveryResultDigit}
        discoveryDrawingDataUrl={mnistDiscoveryDrawingDataUrl}
        discoveryShowAction={false}
        selectedCharacterId={selectedPlayerCharacterId}
        onDiscoveryComplete={advanceStory}
      />
      <MnistWrongFeedbackScene overlay />
    </>
  ) : isMnistScenario ? (
    <MnistStoryVisual
      scene={resolvedScene}
      hideAmbientCharacters={
        isMnistDiscoveryPreview ||
        isMnistDiscoveryScene ||
        mnistVisualDiscoveryPhase === "result"
      }
      discoveryPhase={mnistVisualDiscoveryPhase}
      discoveryResultDigit={mnistDiscoveryResultDigit}
      discoveryDrawingDataUrl={mnistDiscoveryDrawingDataUrl}
      discoveryShowAction={resolvedScene.id !== "mnist-s137"}
      selectedCharacterId={selectedPlayerCharacterId}
      onDiscoveryComplete={advanceStory}
    />
  ) : entryMode === "onboarding" ? (
    <OnboardingStoryVisual
      scene={resolvedScene}
      visualSourceId={onboardingVisualBeatSourceId}
      playColorLoss={playOnboardingColorLoss}
      selectedCharacterId={selectedPlayerCharacterId}
    />
  ) : undefined;

  useEffect(() => {
    const keyboardAdvanceState = getStoryPrototypeKeyboardAdvanceState({
      scenarioCode,
      scene: resolvedScene,
      canAdvanceDialogue,
      isTransitioningRagCappy,
    });

    if (keyboardAdvanceState !== "enabled") return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target =
        event.target instanceof HTMLElement ? event.target.tagName : null;
      if (
        !shouldAdvanceStoryFromKeyboard({
          code: event.code,
          targetTagName: target,
        })
      )
        return;

      event.preventDefault();
      advanceStory();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    canAdvanceDialogue,
    isTransitioningRagCappy,
    onboardingVisualBeatIndex,
    onboardingVisualBeatStepCount,
    resolvedScene,
    savingCompletion,
    scenarioCode,
  ]);

  const renderRegistrationStep = () => {
    if (registrationStep === "character") {
      return (
        <section
          className="onboarding-nickname-registration-scene onboarding-character-registration-scene"
          aria-label="플레이어 캐릭터 선택"
        >
          <div className="onboarding-nickname-registration-card onboarding-character-registration-card">
            <div className="onboarding-nickname-registration-copy">
              <span className="onboarding-nickname-registration-badge">
                캐릭터 선택
              </span>
              <strong>마을에 들어갈 모습을 골라주세요</strong>
            </div>
            <div className="onboarding-character-registration-grid">
              {ONBOARDING_PLAYER_CHARACTER_IDS.map((characterId) => {
                const playerAssets = getOnboardingPlayerAssets(characterId);
                const selected = registrationForm.selectedCharacterId === characterId;

                return (
                  <button
                    key={characterId}
                    type="button"
                    className={`onboarding-character-registration-option${selected ? " selected" : ""}`}
                    onClick={() => selectRegistrationCharacter(characterId)}
                    aria-label={`player ${characterId}`}
                    aria-pressed={selected}
                  >
                    <span className="onboarding-character-registration-actor">
                      {playerAssets.idleFrames.map((frameSrc, index) => (
                        <img
                          key={frameSrc}
                          className={`onboarding-character-registration-actor-frame onboarding-character-registration-actor-frame-${index + 1}`}
                          src={frameSrc}
                          alt=""
                          draggable="false"
                        />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="story-registration-actions onboarding-nickname-registration-actions">
              <button className="story-text-action" type="button" onClick={() => advanceStory()}>
                선택 완료
              </button>
            </div>
          </div>
        </section>
      );
    }

    if (registrationStep === "nickname") {
      return (
        <section
          className="onboarding-nickname-registration-scene"
          aria-label="닉네임 입력"
        >
          <form
            className="onboarding-nickname-registration-card"
            onSubmit={continueNicknameStep}
          >
            <div className="onboarding-nickname-registration-copy">
              <span className="onboarding-nickname-registration-badge">
                입주자 등록
              </span>
              <strong>마을에서 부를 별명</strong>
            </div>
            <label className="onboarding-nickname-registration-field">
              <input
                className="story-registration-input onboarding-nickname-registration-input"
                type="text"
                name="nickname"
                value={registrationForm.nickname}
                onChange={updateRegistrationField}
                maxLength={AUTH_NICKNAME_MAX_LENGTH}
                placeholder="2자 이상 10자 이하로 입력해주세요"
              />
            </label>
            <p
              className={`story-registration-error onboarding-nickname-registration-error ${
                registrationError ? "" : "is-empty"
              }`}
              aria-live="polite"
            >
              {registrationError}
            </p>
            <div className="story-registration-actions onboarding-nickname-registration-actions">
              {canBypassRegistration ? (
                <button
                  className="story-registration-dev-action"
                  type="button"
                  onClick={bypassRegistrationStep}
                  aria-label="개발용으로 건너뛰기"
                >
                  건너뛰기
                </button>
              ) : null}
              <button className="story-text-action" type="submit">
                다음
              </button>
            </div>
          </form>
        </section>
      );
    }

    if (registrationStep === "password") {
      return (
        <section
          className="onboarding-nickname-registration-scene onboarding-password-registration-scene"
          aria-label="마을 암호 입력"
        >
          <form
            className="onboarding-nickname-registration-card onboarding-password-registration-card"
            onSubmit={continuePasswordStep}
          >
            <div className="onboarding-nickname-registration-copy">
              <span className="onboarding-nickname-registration-badge">
                마을 암호 입력
              </span>
              <strong>마을 안에서 쓸 암호</strong>
            </div>
            <div className="onboarding-password-registration-fields">
              <label className="onboarding-nickname-registration-field">
                <input
                  className="story-registration-input onboarding-nickname-registration-input"
                  type="password"
                  name="password"
                  value={registrationForm.password}
                  onChange={updateRegistrationField}
                  autoComplete="new-password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="숫자 4자리"
                />
              </label>
              <label className="onboarding-nickname-registration-field">
                <input
                  className="story-registration-input onboarding-nickname-registration-input"
                  type="password"
                  name="passwordConfirm"
                  value={registrationForm.passwordConfirm}
                  onChange={updateRegistrationField}
                  autoComplete="new-password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="한 번 더 입력"
                />
              </label>
            </div>
            <p
              className={`story-registration-error onboarding-nickname-registration-error ${
                registrationError ? "" : "is-empty"
              }`}
              aria-live="polite"
            >
              {registrationError}
            </p>
            <div className="story-registration-actions onboarding-nickname-registration-actions">
              {canBypassRegistration ? (
                <button
                  className="story-registration-dev-action"
                  type="button"
                  onClick={bypassRegistrationStep}
                >
                  개발용으로 건너뛰기
                </button>
              ) : null}
              <button className="story-text-action" type="submit">
                다음
              </button>
            </div>
          </form>
        </section>
      );
    }

    if (registrationStep === "preference") {
      return (
        <section
          className="onboarding-nickname-registration-scene onboarding-preference-registration-scene"
          aria-label="주민 카드 정보 입력"
        >
          <form
            className="onboarding-nickname-registration-card onboarding-preference-registration-card"
            onSubmit={continuePreferenceStep}
          >
            <div className="onboarding-nickname-registration-copy">
              <span className="onboarding-nickname-registration-badge">
                주민 카드 작성
              </span>
              <strong>카피에게 알려줄 정보를 적어 주세요.</strong>
            </div>
            <div className="onboarding-preference-registration-fields">
              <label className="onboarding-nickname-registration-field">
                <span>좋아하는 색깔</span>
                <input
                  className="story-registration-input onboarding-nickname-registration-input"
                  type="text"
                  name="favoriteColor"
                  value={registrationForm.favoriteColor}
                  onChange={updateRegistrationField}
                  placeholder="예: 노란색"
                />
              </label>
              <label className="onboarding-nickname-registration-field">
                <span>좋아하는 음식</span>
                <input
                  className="story-registration-input onboarding-nickname-registration-input"
                  type="text"
                  name="favoriteFood"
                  value={registrationForm.favoriteFood}
                  onChange={updateRegistrationField}
                  placeholder="예: 떡볶이"
                />
              </label>
            </div>
            <p
              className={`story-registration-error onboarding-nickname-registration-error ${
                registrationError ? "" : "is-empty"
              }`}
              aria-live="polite"
            >
              {registrationError}
            </p>
            <div className="story-registration-actions onboarding-nickname-registration-actions">
              {canBypassRegistration ? (
                <button
                  className="story-registration-dev-action"
                  type="button"
                  onClick={bypassRegistrationStep}
                >
                  개발용으로 건너뛰기
                </button>
              ) : null}
              <button className="story-text-action" type="submit">
                다음
              </button>
            </div>
          </form>
        </section>
      );
    }

    return null;
  };

  const renderGenericPlaceholder = () => (
    <div className="story-placeholder">
      <strong>{resolvedScene.title}</strong>
      <p>{resolvedScene.body}</p>
      <span>이 장면은 전용 UI 블록으로 구성됩니다.</span>
    </div>
  );

  const renderStandardScenePanel = () => {
    const showAdvanceAction =
      !registrationStep && !resolvedScene.choices && !showPlaceholder;
    const storySpeakerDialogue = onboardingVisualBeatNarration
      ? null
      : getStorySpeakerDialogueConfig(
          resolvedScene,
          selectedPlayerCharacterId,
        );
    const advanceLabel = getStoryPrototypeAdvanceLabel({
      entryMode,
      scenarioCode,
      scene: resolvedScene,
    });
    const dialogueBody = onboardingVisualBeatNarration ? (
      <StoryDialogue
        scene={{
          ...resolvedScene,
          speaker: "내레이션",
          body: onboardingVisualBeatNarration,
        }}
      />
    ) : (
      <StoryDialogue
        scene={resolvedScene}
        showSpeaker={!storySpeakerDialogue}
      />
    );

    const renderDialogueExtras = (includeAdvanceAction: boolean) => (
      <>
        {lastFeedback && resolvedScene.kind === "result" ? (
          <AiMissionFeedback tone="hint" label="선택 결과">
            {lastFeedback}
          </AiMissionFeedback>
        ) : null}
        {registrationStep ? null : resolvedScene.choices ? (
          <StoryChoice
            choices={resolvedScene.choices}
            onSelect={selectChoice}
          />
        ) : showAdvanceAction && includeAdvanceAction ? (
          <div className="story-actions">
            <button
              className="story-text-action"
              type="button"
              onClick={handleStandardAdvance}
              disabled={!resolvedScene.nextSceneId && savingCompletion}
            >
              {advanceLabel}
            </button>
          </div>
        ) : null}
        {registrationError && !registrationStep ? (
          <p className="story-registration-error">{registrationError}</p>
        ) : null}
      </>
    );

    if (
      registrationStep === "character" ||
      registrationStep === "nickname" ||
      registrationStep === "password" ||
      registrationStep === "preference"
    )
      return renderRegistrationStep();

    if (!registrationStep && !showPlaceholder && storySpeakerDialogue) {
      const dialogueProps = {
        characterName: storySpeakerDialogue.characterName,
        characterImageSrc: storySpeakerDialogue.characterImageSrc,
        portraitClassName: storySpeakerDialogue.portraitClassName,
        portraitBottomOffset: storySpeakerDialogue.portraitBottomOffset,
        canAdvance: canAdvanceDialogue,
        advanceDisabled: !resolvedScene.nextSceneId && savingCompletion,
        advanceLabel: showAdvanceAction ? advanceLabel : undefined,
        onAdvance: handleStandardAdvance,
      };

      if (storySpeakerDialogue.position === "left") {
        return (
          <StoryCharacterDialogueLeft {...dialogueProps}>
            {dialogueBody}
            {renderDialogueExtras(false)}
          </StoryCharacterDialogueLeft>
        );
      }

      return (
        <StoryCharacterDialogueRight {...dialogueProps}>
          {dialogueBody}
          {renderDialogueExtras(false)}
        </StoryCharacterDialogueRight>
      );
    }

    return (
      <StoryDialoguePanel
        canAdvance={canAdvanceDialogue}
        advanceDisabled={!resolvedScene.nextSceneId && savingCompletion}
        onAdvance={handleStandardAdvance}
      >
        {registrationStep
          ? renderRegistrationStep()
          : showPlaceholder
            ? renderGenericPlaceholder()
            : dialogueBody}
        {lastFeedback && resolvedScene.kind === "result" ? (
          <AiMissionFeedback tone="hint" label="선택 결과">
            {lastFeedback}
          </AiMissionFeedback>
        ) : null}
        {registrationStep ? null : resolvedScene.choices ? (
          <StoryChoice
            choices={resolvedScene.choices}
            onSelect={selectChoice}
          />
        ) : showAdvanceAction ? (
          <div className="story-actions">
            <button
              className="story-text-action"
              type="button"
              onClick={handleStandardAdvance}
              disabled={!resolvedScene.nextSceneId && savingCompletion}
            >
              {advanceLabel}
            </button>
          </div>
        ) : null}
        {registrationError && !registrationStep ? (
          <p className="story-registration-error">{registrationError}</p>
        ) : null}
      </StoryDialoguePanel>
    );
  };

  if (redirectTo) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <main className="story-page">
      {loadingScenario ? null : entryMode === "onboarding" ? (
        shouldPlayOnboardingBgm(resolvedScene) ? <StoryOnboardingBgm /> : null
      ) : (
        <StoryScenarioBgm scenarioCode={scenarioCode} />
      )}
      <StoryMiniGameShell>
        <StoryHomeButton />
        {skipSource && skipTargetLabel ? (
          <StorySkipButton
            getDestination={() =>
              resolveStorySkipDestination(skipSource, completeLearningScenario)
            }
            label={skipTargetLabel}
          />
        ) : null}
        {isRagScenario ? (
          <button
            className="story-skip-action"
            type="button"
            onClick={() => {
              void (async () => {
                const destination = await resolveStorySkipDestination(
                  "RAG",
                  completeLearningScenario,
                );
                navigate(destination);
              })();
            }}
          >
            엔딩으로 건너뛰기
          </button>
        ) : null}
        {loadingScenario ? (
          <section className="story-scene-frame dialogue">
            <div className="story-scene-content">
              <StoryDialoguePanel>
                <p className="story-dialogue-text">장면을 불러오는 중이에요.</p>
              </StoryDialoguePanel>
            </div>
          </section>
        ) : (
          <StorySceneFrame scene={resolvedScene} visual={sceneVisual}>
            {isTransitioningRagCappy ? null : showDialoguePanel ? (
              isMnistDiscoveryScene ? null : isMnistDiscoveryPreview ? (
                renderStandardScenePanel()
              ) : isMnistScenario &&
                isMnistMiniChoiceScene(resolvedScene.id) ? (
                <MnistMiniChoiceScene
                  predictedDigit={mnistDiscoveryResultDigit}
                  onComplete={(choiceId) => {
                    if (choiceId === "diverse") {
                      setSceneId("mnist-correct-visual");
                    } else if (choiceId === "same-three") {
                      setSceneId("mnist-s152");
                    } else {
                      setSceneId("mnist-s156");
                    }
                  }}
                />
              ) : isMnistScenario &&
                isMnistCorrectFeedbackScene(resolvedScene.id) ? (
                <MnistCorrectFeedbackScene onComplete={advanceStory} />
              ) : isMnistScenario &&
                isMnistCorrectOverlayScene(resolvedScene.id) ? (
                renderStandardScenePanel()
              ) : isMnistScenario &&
                isMnistWrongFeedbackScene(resolvedScene.id) ? (
                <MnistWrongFeedbackScene onComplete={advanceStory} />
              ) : isMnistScenario &&
                isMnistWrongOverlayScene(resolvedScene.id) ? (
                renderStandardScenePanel()
              ) : isMnistScenario &&
                isMnistStoryInteractionScene(resolvedScene.id) ? (
                <MnistStoryScenePanel
                  onComplete={advanceStory}
                  previewStep={mnistPreviewStep ?? undefined}
                />
              ) : isRagScenario ? (
                <RagStoryScenePanel
                  scene={resolvedScene}
                  storyProfile={storyProfile}
                  isEnding={isRagEnding}
                  isTransitioningCappy={isTransitioningRagCappy}
                  lastFeedback={lastFeedback}
                  savingCompletion={savingCompletion}
                  entryMode={entryMode}
                  onAdvance={handleStandardAdvance}
                  onSelectChoice={selectChoice}
                />
              ) : (
                renderStandardScenePanel()
              )
            ) : (
              <button
                aria-label="다음 장면으로 이동"
                className={`story-scene-advance${
                  isRagScenario &&
                  ragPhase === "intro" &&
                  resolvedScene.id === "rag-s191"
                    ? " rag-story-opening-advance"
                    : ""
                }${
                  isRagScenario &&
                  ragPhase === "intro" &&
                  resolvedScene.id === "rag-s197"
                    ? " rag-story-book-focus-advance"
                    : ""
                }${
                  isRagScenario &&
                  ragPhase === "intro" &&
                  (resolvedScene.id === "rag-s209" ||
                    resolvedScene.id === "rag-s211" ||
                    resolvedScene.id === "rag-s214")
                    ? " rag-story-cappy-auto-advance"
                    : ""
                }`}
                type="button"
                onClick={
                  resolvedScene.nextSceneId ? goNext : () => void finishStory()
                }
              >
                <span className="story-scene-advance-label">다음</span>
              </button>
            )}
          </StorySceneFrame>
        )}
      </StoryMiniGameShell>
      {nextStoryReplayDestination && (
        <div
          className="story-replay-next-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="다음 스토리 이동 선택"
        >
          <div className="story-replay-next-dialog">
            <p className="story-replay-next-message">
              다음 스토리는 완료 했던 경험이 있습니다.
              <br />
              어디로 넘어갈까요?
            </p>
            <div className="story-replay-next-actions">
              <button
                type="button"
                className="story-replay-next-home"
                onClick={() => {
                  setNextStoryReplayDestination(null);
                  navigate("/home", { replace: true });
                }}
              >
                홈으로 가기
              </button>
              <button
                type="button"
                className="story-replay-next-continue"
                onClick={() => {
                  const target = nextStoryReplayDestination;
                  setNextStoryReplayDestination(null);
                  navigate(target, { replace: true });
                }}
              >
                다음 스토리 진행하기
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
