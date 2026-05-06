export type SceneSpeaker = "나미" | "아이" | "플레이어" | "동보 AI" | null;

export type SceneId =
  | "S087"
  | "S088"
  | "S089"
  | "S090"
  | "S091"
  | "S092"
  | "S093"
  | "S094"
  | "S095"
  | "S096"
  | "S097"
  | "S098"
  | "S099"
  | "S100"
  | "S101"
  | "S102"
  | "S103";

export type PetDiscoveryScene = {
  id: SceneId;
  speaker: SceneSpeaker;
  subtitle: string;
  kind?: "dialogue" | "choice";
};

export const PET_DISCOVERY_SCENES: Record<SceneId, PetDiscoveryScene> = {
  S087: {
    id: "S087",
    speaker: "아이",
    subtitle: "동보 AI가 검은 강아지를 고양이로 본 이유가 뭘까?",
  },
  S088: {
    id: "S088",
    speaker: "아이",
    subtitle: "원인을 하나 골라보자.",
    kind: "choice",
  },
  S089: {
    id: "S089",
    speaker: "아이",
    subtitle: "맞아. AI가 처음 본 예시는 흰 강아지와 검은 고양이뿐이었어.",
  },
  S090: {
    id: "S090",
    speaker: "아이",
    subtitle: "그래서 색을 단서로 너무 크게 배워버린 거야.",
  },
  S091: {
    id: "S091",
    speaker: "아이",
    subtitle: "학습 데이터가 한쪽으로 치우치면 이런 오답이 생겨.",
  },
  S092: {
    id: "S092",
    speaker: "아이",
    subtitle: "이제 다양한 사진으로 다시 가르쳐보자.",
  },
  S093: {
    id: "S093",
    speaker: "아이",
    subtitle: "사진이 크고 작고는 이번 문제의 핵심이 아니야.",
  },
  S094: {
    id: "S094",
    speaker: "아이",
    subtitle: "동보 AI가 왜 헷갈렸는지 단서를 다시 보자.",
  },
  S095: {
    id: "S095",
    speaker: "아이",
    subtitle: "처음 학습 예시를 보면 색 조합이 반복되고 있어.",
  },
  S096: {
    id: "S096",
    speaker: "아이",
    subtitle: "핵심은 사진 크기가 아니라 학습 데이터의 편향이야.",
  },
  S097: {
    id: "S097",
    speaker: "아이",
    subtitle: "다시 선택해보자.",
  },
  S098: {
    id: "S098",
    speaker: "아이",
    subtitle: "AI가 동물을 좋아하거나 싫어해서 고르는 건 아니야.",
  },
  S099: {
    id: "S099",
    speaker: "아이",
    subtitle: "AI는 마음으로 판단하지 않고 학습한 패턴으로 판단해.",
  },
  S100: {
    id: "S100",
    speaker: "아이",
    subtitle: "지금은 색 패턴을 과하게 단서로 삼은 상태야.",
  },
  S101: {
    id: "S101",
    speaker: "아이",
    subtitle: "학습에 쓴 사진 구성을 다시 떠올려보자.",
  },
  S102: {
    id: "S102",
    speaker: "아이",
    subtitle: "다시 선택해보자.",
  },
  S103: {
    id: "S103",
    speaker: "플레이어",
    subtitle: "좋아! 동보 AI, 새로운 사진들을 다시 배워보자!",
  },
};

export type Choice = 1 | 2 | 3;

export const DEFAULT_NEXT: Partial<Record<SceneId, SceneId>> = {
  S087: "S088",
  S089: "S090",
  S090: "S091",
  S091: "S092",
  S093: "S094",
  S094: "S095",
  S095: "S096",
  S096: "S097",
  S098: "S099",
  S099: "S100",
  S100: "S101",
  S101: "S102",
};

export const CHOICE_START: Record<Choice, SceneId> = {
  1: "S093",
  2: "S089",
  3: "S098",
};

export const BRANCH_END_NEXT: Record<"S092" | "S097" | "S102", SceneId> = {
  S092: "S103",
  S097: "S088",
  S102: "S088",
};
