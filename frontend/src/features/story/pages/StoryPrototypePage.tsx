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

import { ApiError, signup } from "@/api/auth";
import {
  completeLearningScenario,
  fetchLearningScenarioProgress,
} from "@/api/learningScenarios";
import { saveRagUserCard } from "@/api/rag";
import { fetchCharacters, type CharacterSummary } from "@/api/user";
import AiMissionFeedback from "@/components/guide/AiMissionFeedback";
import { useBgm } from "@/features/audio/BgmProvider";
import {
  getStoryBgmKey,
  type StoryScenarioBgmKey,
} from "@/features/audio/storyBgm";
import { isLocalDevAuthHost } from "@/features/auth/utils/devAuth";
import {
  getAuthNicknameValidationMessage,
  getPinValidationMessage,
} from "@/features/auth/utils/authForm";
import {
  createVisibleCharacters,
  normalizeSelectedCharacterId,
} from "@/features/profile/utils/profileForm";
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
  ONBOARDING_VISUAL_BEAT_AUTO_ADVANCE_MS,
  getOnboardingVisualBeatSourceIds,
  getOnboardingVisualBeatNarration,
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
import onboardingPlayerIdleFrame1Src from "@/assets/sprites/story/rag/player_idle_1.webp";
import onboardingPlayerIdleFrame2Src from "@/assets/sprites/story/rag/player_idle_2.webp";
import onboardingPlayerIdleFrame3Src from "@/assets/sprites/story/rag/player_idle_3.webp";
import onboardingPlayerIdleFrame4Src from "@/assets/sprites/story/rag/player_idle_4.webp";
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
  getPreviousSceneIdForScenario,
  getSceneForScenario,
} from "../utils/storySceneRegistry";
import { getStorySpeakerDialogueConfig } from "../utils/storySpeakerDialogue";
import { resolveStoryScenario } from "../utils/storyScenario";
import { shouldAdvanceStoryFromKeyboard } from "../utils/storyAdvanceInput";
import { resolveStorySkipDestination } from "../utils/storySkipNavigation";
import type { LearningScenarioCode } from "../utils/storyProgress";

import "../shared/story.css";
import "../intro/story-intro.css";
import "../pet/story-pet.css";
import "../mnist/story-mnist.css";
import "../rag/story-rag.css";
import "../ending/story-ending.css";

type StoryPrototypePageProps = {
  entryMode?: StoryEntryMode;
};

function StoryScenarioBgm({ scenarioCode }: { scenarioCode: LearningScenarioCode }) {
  const bgmKey = getStoryBgmKey(scenarioCode);

  if (!bgmKey) return null;

  return <StoryScenarioBgmTrack bgmKey={bgmKey} />;
}

function StoryScenarioBgmTrack({ bgmKey }: { bgmKey: StoryScenarioBgmKey }) {
  useBgm(bgmKey);
  return null;
}

type StoryRegistrationForm = {
  nickname: string;
  password: string;
  passwordConfirm: string;
  favoriteColor: string;
  favoriteFood: string;
  selectedCharacterId: number | null;
};

const initialRegistrationForm: StoryRegistrationForm = {
  nickname: "",
  password: "",
  passwordConfirm: "",
  favoriteColor: "",
  favoriteFood: "",
  selectedCharacterId: null,
};

const canBypassRegistration =
  import.meta.env.DEV &&
  typeof window !== "undefined" &&
  isLocalDevAuthHost(window.location.hostname);

const onboardingPlayerIdleFrames = [
  onboardingPlayerIdleFrame1Src,
  onboardingPlayerIdleFrame2Src,
  onboardingPlayerIdleFrame3Src,
  onboardingPlayerIdleFrame4Src,
];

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
  const [characters, setCharacters] = useState<CharacterSummary[]>([]);
  const [characterError, setCharacterError] = useState("");
  const [storyProfile, setStoryProfile] = useState<StoryProfileDraft>(() =>
    loadStoryProfileDraft(),
  );
  const [ragCappyTransition, setRagCappyTransition] =
    useState<RagCappyTransitionState>(INITIAL_RAG_CAPPY_TRANSITION);
  const [showRagSkipConfirm, setShowRagSkipConfirm] = useState(false);
  const [onboardingVisualBeatIndex, setOnboardingVisualBeatIndex] = useState(0);

  const scene = getSceneForScenario(scenarioCode, sceneId);
  const resolvedScene = useMemo(
    () => applyStoryProfile(scene, storyProfile),
    [scene, storyProfile],
  );
  const registrationStep =
    entryMode === "onboarding"
      ? getOnboardingRegistrationStep(resolvedScene.id)
      : null;
  const visibleCharacters = useMemo(
    () => createVisibleCharacters(characters, null),
    [characters],
  );
  const isMnistDiscoveryPreview =
    requestedScenarioCode === "MNIST" && searchParams.has("mnistDiscovery");
  const isOnboardingVisualBeat =
    entryMode === "onboarding" &&
    shouldRenderOnboardingSceneAsVisualBeat(resolvedScene);
  const onboardingVisualBeatNarration =
    entryMode === "onboarding"
      ? getOnboardingVisualBeatNarration(resolvedScene)
      : null;
  const onboardingVisualBeatSourceIds = useMemo(
    () =>
      entryMode === "onboarding"
        ? getOnboardingVisualBeatSourceIds(resolvedScene)
        : [],
    [entryMode, resolvedScene],
  );
  const onboardingVisualBeatSourceId =
    onboardingVisualBeatSourceIds[onboardingVisualBeatIndex] ??
    onboardingVisualBeatSourceIds[0];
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
      nickname: user?.nickname?.trim() || loadedDraft.nickname,
    };

    setStoryProfile(nextDraft);
    saveStoryProfileDraft(nextDraft);
  }, [user?.nickname]);

  useEffect(() => {
    if (entryMode !== "onboarding") return undefined;

    let cancelled = false;

    async function loadCharacters() {
      try {
        const response = await fetchCharacters();
        if (!cancelled) {
          setCharacters(response.characters);
        }
      } catch {
        if (!cancelled) {
          setCharacterError(
            "캐릭터 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
          );
        }
      }
    }

    void loadCharacters();

    return () => {
      cancelled = true;
    };
  }, [entryMode]);

  const goNext = () => {
    const nextSceneId = getNextSceneIdForScenario(
      scenarioCode,
      resolvedScene.id,
    );
    if (nextSceneId) setSceneId(nextSceneId);
  };

  const goBack = () => {
    const previousSceneId = getPreviousSceneIdForScenario(
      scenarioCode,
      resolvedScene.id,
    );
    if (previousSceneId) {
      setSceneId(previousSceneId);
      return;
    }

    if (isRagEnding) {
      navigate("/rag", { replace: true });
      return;
    }

    if (requestedScenarioCode) {
      navigate("/story", { replace: true });
      return;
    }

    navigate("/", { replace: true });
  };

  const advanceOnboardingVisualBeat = () => {
    if (onboardingVisualBeatSourceIds.length <= 1) return false;
    if (onboardingVisualBeatIndex >= onboardingVisualBeatSourceIds.length - 1) {
      return false;
    }

    setOnboardingVisualBeatIndex((currentIndex) =>
      Math.min(currentIndex + 1, onboardingVisualBeatSourceIds.length - 1),
    );
    return true;
  };

  useEffect(() => {
    if (
      onboardingVisualBeatSourceIds.length <= 1 ||
      onboardingVisualBeatIndex >= onboardingVisualBeatSourceIds.length - 1
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setOnboardingVisualBeatIndex((currentIndex) =>
        Math.min(currentIndex + 1, onboardingVisualBeatSourceIds.length - 1),
      );
    }, ONBOARDING_VISUAL_BEAT_AUTO_ADVANCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [onboardingVisualBeatIndex, onboardingVisualBeatSourceIds.length]);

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
    setRegistrationForm((previous) => ({ ...previous, [name]: value }));
  };

  const selectCharacter = (characterId: number) => {
    setRegistrationForm((previous) => ({
      ...previous,
      selectedCharacterId: normalizeSelectedCharacterId(characterId),
    }));
    setRegistrationError("");
  };

  const continueNicknameStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRegistrationError("");

    const nicknameMessage = getAuthNicknameValidationMessage(
      registrationForm.nickname,
    );
    if (nicknameMessage) {
      setRegistrationError(nicknameMessage);
      return;
    }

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

    goNext();
  };

  const continueCharacterStep = () => {
    setRegistrationError("");

    if (registrationForm.selectedCharacterId === null) {
      setRegistrationError("캐릭터를 하나 골라 주세요.");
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
    if (shouldMoveDirectlyToRagExperience) {
      moveToRagExperience();
      return;
    }

    if (advanceOnboardingVisualBeat()) return;

    if (resolvedScene.nextSceneId) {
      goNext();
      return;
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
        !registrationForm.favoriteFood.trim() ||
        registrationForm.selectedCharacterId === null;

      if (canBypassRegistration && hasIncompleteRegistration) {
        loginAsDevUser();
        navigate("/story", { replace: true });
        return;
      }

      try {
        if (registrationForm.selectedCharacterId === null) {
          throw new Error("캐릭터를 선택해 주세요.");
        }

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

    const destination = await resolveStoryCompletionDestination(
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

    navigate(destination, { replace: entryMode === "authenticated" });
  };

  const advanceStory = (predictedDigit?: number, drawingDataUrl?: string) => {
    if (shouldMoveDirectlyToRagExperience) {
      moveToRagExperience();
      return;
    }

    if (advanceOnboardingVisualBeat()) return;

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
    />
  ) : isMnistScenario && isMnistCorrectOverlayScene(resolvedScene.id) ? (
    <>
      <MnistStoryVisual
        scene={resolvedScene}
        discoveryResultDigit={mnistDiscoveryResultDigit}
        discoveryDrawingDataUrl={mnistDiscoveryDrawingDataUrl}
        discoveryShowAction={false}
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
      onDiscoveryComplete={advanceStory}
    />
  ) : entryMode === "onboarding" ? (
    <OnboardingStoryVisual
      scene={resolvedScene}
      visualSourceId={onboardingVisualBeatSourceId}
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
    onboardingVisualBeatSourceIds.length,
    resolvedScene,
    savingCompletion,
    scenarioCode,
  ]);

  const renderRegistrationStep = () => {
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
                placeholder="2자 이상 10자 이하로 입력해주세요"
              />
            </label>
            {registrationError ? (
              <p className="story-registration-error onboarding-nickname-registration-error">
                {registrationError}
              </p>
            ) : null}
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
            {registrationError ? (
              <p className="story-registration-error onboarding-nickname-registration-error">
                {registrationError}
              </p>
            ) : null}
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

    if (registrationStep === "character") {
      return (
        <section
          className="onboarding-nickname-registration-scene onboarding-character-registration-scene"
          aria-label="함께 다닐 캐릭터 선택"
        >
          <div className="onboarding-nickname-registration-card onboarding-character-registration-card">
            <div className="onboarding-nickname-registration-copy">
              <span className="onboarding-nickname-registration-badge">
                주민 모습 선택
              </span>
              <strong>마을에서 사용할 내 모습을 골라 주세요.</strong>
            </div>
            {characterError ? (
              <p className="story-registration-error onboarding-nickname-registration-error">
                {characterError}
              </p>
            ) : null}
            <div className="story-character-grid onboarding-character-registration-grid">
              {visibleCharacters.map((character) => (
                <button
                  key={character.characterId}
                  type="button"
                  className={`story-character-card onboarding-character-registration-option ${
                    registrationForm.selectedCharacterId ===
                    character.characterId
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => selectCharacter(character.characterId)}
                >
                  <span className="story-character-thumb onboarding-character-registration-actor">
                    {onboardingPlayerIdleFrames.map((frameSrc, frameIndex) => (
                      <img
                        key={frameSrc}
                        className={`onboarding-character-registration-actor-frame onboarding-character-registration-actor-frame-${frameIndex + 1}`}
                        src={frameSrc}
                        alt=""
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ))}
                  </span>
                </button>
              ))}
            </div>
            {registrationError ? (
              <p className="story-registration-error onboarding-nickname-registration-error">
                {registrationError}
              </p>
            ) : null}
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
              <button
                className="story-text-action"
                type="button"
                onClick={continueCharacterStep}
              >
                다음
              </button>
            </div>
          </div>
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
            {registrationError ? (
              <p className="story-registration-error onboarding-nickname-registration-error">
                {registrationError}
              </p>
            ) : null}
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
      : getStorySpeakerDialogueConfig(resolvedScene);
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

    const dialogueExtras = (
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
      </>
    );

    if (
      registrationStep === "nickname" ||
      registrationStep === "password" ||
      registrationStep === "character" ||
      registrationStep === "preference"
    )
      return renderRegistrationStep();

    if (!registrationStep && !showPlaceholder && storySpeakerDialogue) {
      const dialogueProps = {
        characterName: storySpeakerDialogue.characterName,
        characterImageSrc: storySpeakerDialogue.characterImageSrc,
        portraitClassName: storySpeakerDialogue.portraitClassName,
        canAdvance: canAdvanceDialogue,
        advanceDisabled: !resolvedScene.nextSceneId && savingCompletion,
        advanceLabel: showAdvanceAction ? advanceLabel : undefined,
        onAdvance: handleStandardAdvance,
      };

      if (storySpeakerDialogue.position === "left") {
        return (
          <StoryCharacterDialogueLeft {...dialogueProps}>
            {dialogueBody}
            {dialogueExtras}
          </StoryCharacterDialogueLeft>
        );
      }

      return (
        <StoryCharacterDialogueRight {...dialogueProps}>
          {dialogueBody}
          {dialogueExtras}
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
      {loadingScenario ? null : <StoryScenarioBgm scenarioCode={scenarioCode} />}
      <StoryMiniGameShell>
        {!isMnistScenario && (
          <button className="story-back-action" type="button" onClick={goBack}>
            {"< 이전"}
          </button>
        )}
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
            onClick={() => setShowRagSkipConfirm(true)}
          >
            스토리 건너뛰기
          </button>
        ) : null}
        {showRagSkipConfirm ? (
          <div className="story-skip-confirm-overlay" role="presentation">
            <section
              className="story-skip-confirm-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="story-rag-skip-confirm-title"
            >
              <strong id="story-rag-skip-confirm-title">
                스토리를 건너뛸까요?
              </strong>
              <p>스토리를 다시 진행할 수 없습니다.</p>
              <div className="story-skip-confirm-actions">
                <button
                  className="story-skip-confirm-button secondary"
                  type="button"
                  onClick={() => setShowRagSkipConfirm(false)}
                >
                  계속 보기
                </button>
                <button
                  className="story-skip-confirm-button primary"
                  type="button"
                  onClick={() => navigate("/rag")}
                >
                  건너뛰기
                </button>
              </div>
            </section>
          </div>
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
                  onAdvance={advanceStory}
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
    </main>
  );
}
