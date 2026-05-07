export type SceneSpeaker = "나미" | "아이" | "플레이어" | "유치원 AI" | null;

export type SceneId =
  | "S079"
  | "S080"
  | "S081"
  | "S082"
  | "S083"
  | "S084"
  | "S085"
  | "S086"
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
  | "S103"
  | "S104";

export type PetDiscoveryScene = {
  id: SceneId;
  speaker: SceneSpeaker;
  subtitle: string;
  kind?: "dialogue" | "choice";
};

export const PET_DISCOVERY_SCENES: Record<SceneId, PetDiscoveryScene> = {
  S079: {
    id: "S079",
    speaker: "유치원 AI",
    subtitle: "학습 완료! 이제 다 맞힐 수 있어요.",
  },
  S080: {
    id: "S080",
    speaker: null,
    subtitle: "(나미가 흰 고양이를 다시 보여준다.)",
  },
  S081: {
    id: "S081",
    speaker: "유치원 AI",
    subtitle: "이 친구는.. 강아지일 가능성이 높아요!",
  },
  S082: {
    id: "S082",
    speaker: "나미",
    subtitle: "어? 고양이인데?",
  },
  S083: {
    id: "S083",
    speaker: "플레이어",
    subtitle: "어?? 가르쳐줬는데 왜 흰 고양이를 강아지라고 하는 거지?",
  },
  S084: {
    id: "S084",
    speaker: null,
    subtitle: "(이번에는 검은 강아지를 보여준다)",
  },
  S085: {
    id: "S085",
    speaker: "유치원 AI",
    subtitle: "이 친구는... 고양이일 가능성이 높아요!",
  },
  S086: {
    id: "S086",
    speaker: "나미",
    subtitle: "아이고... 이번엔 검은 강아지를 고양이라고 했네.",
  },
  S087: {
    id: "S087",
    speaker: "아이",
    subtitle: "유치원 AI가 검은 강아지를 고양이로 본 이유가 뭘까?",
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
    subtitle: "그럼 어떻게 도와줄 수 있을까?",
  },
  S093: {
    id: "S093",
    speaker: "플레이어",
    subtitle: "다양한 친구들의 사진을 더 보여주면 어떨까?",
  },
  S094: {
    id: "S094",
    speaker: "아이",
    subtitle: "사진이 크고 작고는 이번 문제의 핵심이 아니야.",
  },
  S095: {
    id: "S095",
    speaker: "아이",
    subtitle: "유치원 AI가 왜 헷갈렸는지 단서를 다시 보자.",
  },
  S096: {
    id: "S096",
    speaker: "아이",
    subtitle: "처음 학습 예시를 보면 색 조합이 반복되고 있어.",
  },
  S097: {
    id: "S097",
    speaker: "아이",
    subtitle: "핵심은 사진 크기가 아니라 학습 데이터의 편향이야.",
  },
  S098: {
    id: "S098",
    speaker: "아이",
    subtitle: "다시 선택해보자.",
  },
  S099: {
    id: "S099",
    speaker: "아이",
    subtitle: "AI가 동물을 좋아하거나 싫어해서 고르는 건 아니야.",
  },
  S100: {
    id: "S100",
    speaker: "아이",
    subtitle: "AI는 마음으로 판단하지 않고 학습한 패턴으로 판단해.",
  },
  S101: {
    id: "S101",
    speaker: "아이",
    subtitle: "지금은 색 패턴을 과하게 단서로 삼은 상태야.",
  },
  S102: {
    id: "S102",
    speaker: "아이",
    subtitle: "학습에 쓴 사진 구성을 다시 떠올려보자.",
  },
  S103: {
    id: "S103",
    speaker: "아이",
    subtitle: "다시 선택해보자.",
  },
  S104: {
    id: "S104",
    speaker: "아이",
    subtitle: "맞아! 유치원 AI에게 새로운 친구들의 사진들을 더 알려줘보자!",
  },
};

export type Choice = 1 | 2 | 3;

export const DEFAULT_NEXT: Partial<Record<SceneId, SceneId>> = {
  S079: "S080",
  S080: "S081",
  S081: "S082",
  S082: "S083",
  S083: "S084",
  S084: "S085",
  S085: "S086",
  S086: "S087",
  S087: "S088",
  S089: "S090",
  S090: "S091",
  S091: "S092",
  S092: "S093",
  S094: "S095",
  S095: "S096",
  S096: "S097",
  S097: "S098",
  S099: "S100",
  S100: "S101",
  S101: "S102",
  S102: "S103",
};

export const CHOICE_START: Record<Choice, SceneId> = {
  1: "S094",
  2: "S089",
  3: "S099",
};

export const BRANCH_END_NEXT: Record<"S093" | "S098" | "S103", SceneId> = {
  S093: "S104",
  S098: "S088",
  S103: "S088",
};
