export type IntroScene = {
  id: string;
  speaker: "나미" | "아이" | "플레이어" | null;
  subtitle: string;
};

export type SceneSpeaker = "나미" | "아이" | "플레이어" | "유치원 AI" | null;

export type TrainRound1Scene = {
  id: string;
  speaker: SceneSpeaker;
  subtitle: string;
  kind?: "dialogue" | "labeling-intro";
};

export const INTRO_SCENES: IntroScene[] = [
  {
    id: "S061",
    speaker: null,
    subtitle: "(동물 유치원 안. 유치원 선생님 나미가 곤란한 표정으로 서 있다.)",
  },
  {
    id: "S062",
    speaker: "나미",
    subtitle: "어! 안녕… 우릴 도와주러 온 친구니?",
  },
  {
    id: "S063",
    speaker: "나미",
    subtitle: "우리 유치원 AI가 자꾸 동물 친구들을 헷갈려 해.",
  },
  {
    id: "S064",
    speaker: "나미",
    subtitle: "오늘만 벌써 다섯 번이나 틀렸어.",
  },
  {
    id: "S065",
    speaker: "아이",
    subtitle: "그럼 우리가 한번 도와볼까?",
  },
  {
    id: "S065A",
    speaker: "플레이어",
    subtitle: "응, 좋아!",
  },
  {
    id: "S065B",
    speaker: "플레이어",
    subtitle: "지금 어떻게 헷갈려하는데?",
  },
  {
    id: "S066",
    speaker: "나미",
    subtitle: "직접 보면 알 거야....",
  },
];

export const TRAIN_ROUND1_SCENES: TrainRound1Scene[] = [
  { id: "S067", speaker: null, subtitle: "(나미가 유치원 AI에게 흰 고양이를 보여준다.)" },
  { id: "S068", speaker: "유치원 AI", subtitle: "이 친구는… 강아지일 가능성이 높아요!" },
  { id: "S069", speaker: null, subtitle: "(이번에는 나미가 검정 강아지를 보여준다.)" },
  { id: "S070", speaker: "유치원 AI", subtitle: "이 친구는… 고양이일 가능성이 높아요!" },
  { id: "S071", speaker: "나미", subtitle: "봐… 자꾸 이상하게 말하지? 도대체 뭐가 문제인지 모르겠어…" },
  { id: "S072", speaker: "아이", subtitle: "지금 유치원 AI는 아직 충분히 배우지 못한 상태야." },
  { id: "S073", speaker: "아이", subtitle: "지금부터 우리가 유치원 AI의 선생님이 되어보자." },
  { id: "S074", speaker: "플레이어", subtitle: "선생님?" },
  { id: "S074A", speaker: null, subtitle: "", kind: "labeling-intro" },
  { id: "S075", speaker: "아이", subtitle: "응. 유치원 AI는 사진 속 동물이 뭔지 아직 모르거든." },
  { id: "S075A", speaker: "아이", subtitle: "우리가 정답 이름표를 골라서 가르쳐주자." },
  { id: "S076", speaker: "플레이어", subtitle: "이름표를 붙이면 유치원 AI가 배울 수 있어?" },
  { id: "S077", speaker: "아이", subtitle: "응. 우리가 알려준 사진과 이름표를 보고 배우는 거야." },
  { id: "S078", speaker: "아이", subtitle: "시작해볼까?" },
];

export const SAMPLE_CARD_STACK = [
  { id: "dog-1", species: "dog" as const },
  { id: "cat-1", species: "cat" as const },
  { id: "dog-2", species: "dog" as const },
  { id: "cat-2", species: "cat" as const },
  { id: "dog-3", species: "dog" as const },
  { id: "cat-3", species: "cat" as const },
];
