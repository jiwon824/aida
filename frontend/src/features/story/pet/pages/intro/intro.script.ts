export type IntroScene = {
  id: string;
  speaker: "나미" | "아이" | "플레이어" | null;
  subtitle: string;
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
    id: "S066",
    speaker: "플레이어",
    subtitle: "응, 좋아!",
  },
  {
    id: "S066",
    speaker: "플레이어",
    subtitle: "정확히 어떻게 헷갈리는 건데?",
  },
  {
    id: "S066",
    speaker: "나미",
    subtitle: "직접 보면 알 거야....",
  },
];
