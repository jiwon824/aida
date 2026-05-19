import type { StoryScene } from '../types'
import { shouldSkipOnboardingVisualBeatInPlayback } from '../intro/onboardingVisualLayout'

export type OnboardingRegistrationStep = 'character' | 'nickname' | 'password' | 'preference'

export const ONBOARDING_STORY_SCENES: StoryScene[] = [
    {
      "id": "onboarding-s001",
      "sourceId": "S001",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "stage",
      "title": "밝고 따뜻한 마을 풍경. 아기자기한 BGM",
      "speaker": "",
      "body": "밝고 따뜻한 마을 풍경. 아기자기한 BGM",
      "backgroundKey": "townOpening",
      "sceneDescription": "밝고 따뜻한 마을 풍경. 아기자기한 BGM",
      "characters": [],
      "nextSceneId": "onboarding-s002"
    },
    {
      "id": "onboarding-s002",
      "sourceId": "S002",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "dialogue",
      "title": "내레이션_여기는 아이다 마을. AI 친구들이 주민들을 도와주는 따뜻한 동네",
      "speaker": "내레이션",
      "body": "여기는 아이다 마을. AI 친구들이 주민들을 도와주는 따뜻한 동네였어.",
      "backgroundKey": "townOpening",
      "characters": [
        {
          "id": "내레이션",
          "name": "내레이션",
          "position": "center",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s003"
    },
    {
      "id": "onboarding-s003",
      "sourceId": "S003",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "stage",
      "title": "화면이 점점 흐려지고, 마을의 색이 빠지기 시작한다.",
      "speaker": "",
      "body": "화면이 점점 흐려지고, 마을의 색이 빠지기 시작한다.",
      "backgroundKey": "townOpening",
      "sceneDescription": "화면이 점점 흐려지고, 마을의 색이 빠지기 시작한다.",
      "characters": [],
      "nextSceneId": "onboarding-s004"
    },
    {
      "id": "onboarding-s004",
      "sourceId": "S004",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "dialogue",
      "title": "내레이션_그런데 어느 날부터… AI 친구들의 말이 자꾸 이상해지기 시작했어",
      "speaker": "내레이션",
      "body": "그런데 어느 날부터… AI 친구들의 말이 자꾸 이상해지기 시작했어.",
      "backgroundKey": "townOpening",
      "characters": [
        {
          "id": "내레이션",
          "name": "내레이션",
          "position": "center",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s005"
    },
    {
      "id": "onboarding-s005",
      "sourceId": "S005",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "stage",
      "title": "빠른 컷 전환 — 효과음과 함께",
      "speaker": "",
      "body": "빠른 컷 전환 — 효과음과 함께",
      "backgroundKey": "townOpening",
      "sceneDescription": "빠른 컷 전환 — 효과음과 함께",
      "characters": [],
      "nextSceneId": "onboarding-s006"
    },
    {
      "id": "onboarding-s006",
      "sourceId": "S006",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "dialogue",
      "title": "손님_네…? 이 친구는 강아지인데요?",
      "speaker": "손님",
      "body": "네…? 이 친구는 강아지인데요?",
      "backgroundKey": "townOpening",
      "characters": [
        {
          "id": "손님",
          "name": "손님",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s007"
    },
    {
      "id": "onboarding-s007",
      "sourceId": "S007",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "dialogue",
      "title": "7번지 주민_아니, 7번지인데요!",
      "speaker": "7번지 주민",
      "body": "아니, 7번지인데요!",
      "backgroundKey": "townOpening",
      "characters": [
        {
          "id": "7번지-주민",
          "name": "7번지 주민",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s008"
    },
    {
      "id": "onboarding-s008",
      "sourceId": "S008",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "dialogue",
      "title": "주민_전혀 아닌데요…?",
      "speaker": "주민",
      "body": "전혀 아닌데요…?",
      "backgroundKey": "townOpening",
      "characters": [
        {
          "id": "주민",
          "name": "주민",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s009"
    },
    {
      "id": "onboarding-s009",
      "sourceId": "S009",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "stage",
      "title": "마을 색이 더 흐려짐",
      "speaker": "",
      "body": "마을 색이 더 흐려짐",
      "backgroundKey": "townOpening",
      "sceneDescription": "마을 색이 더 흐려짐",
      "characters": [],
      "nextSceneId": "onboarding-s010"
    },
    {
      "id": "onboarding-s010",
      "sourceId": "S010",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "dialogue",
      "title": "내레이션_주민들은 AI 말을 그대로 믿었다가 자꾸 곤란해졌어.",
      "speaker": "내레이션",
      "body": "주민들은 AI 말을 그대로 믿었다가 자꾸 곤란해졌어.",
      "backgroundKey": "townOpening",
      "characters": [
        {
          "id": "내레이션",
          "name": "내레이션",
          "position": "center",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s011"
    },
    {
      "id": "onboarding-s011",
      "sourceId": "S011",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:00 ~ 0:40 | 오프닝 시네마틱",
      "kind": "dialogue",
      "title": "내레이션_이대로 가면, 마을은 곧 모든 색을 잃을지도 몰라.",
      "speaker": "내레이션",
      "body": "이대로 가면, 마을은 곧 모든 색을 잃을지도 몰라.",
      "backgroundKey": "townColorLoss",
      "characters": [
        {
          "id": "내레이션",
          "name": "내레이션",
          "position": "center",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s011-character"
    },
    {
      "id": "onboarding-s011-character",
      "sourceId": "S011",
      "chapter": "?ëª…ë“ƒæ¿¡? ï§ë‰ì“£ ?ë‚†ï¼œ ?ì¢Žê»Œ",
      "section": "0:00 ~ 0:40 | ?ã…½ë´½???ì’•ê½•ï§ëŠë–›",
      "kind": "ui",
      "title": "플레이어 캐릭터 선택",
      "speaker": "",
      "body": "마을에 들어갈 캐릭터를 선택한다.",
      "backgroundKey": "townColorLoss",
      "characters": [],
      "nextSceneId": "onboarding-s012"
    },
    {
      "id": "onboarding-s012",
      "sourceId": "S012",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:40 ~ 1:10 | 카피 등장 + 임무 부여",
      "kind": "stage",
      "title": "다다다다 — 빠른 발소리. 카피가 편지 더미를 한아름 안고 헉헉대",
      "speaker": "",
      "body": "다다다다 — 빠른 발소리. 카피가 편지 더미를 한아름 안고 헉헉대며 등장한다. 머리 위에 !! 알림 아이콘이 깜빡인다.",
      "backgroundKey": "townEntry",
      "sceneDescription": "다다다다 — 빠른 발소리. 카피가 편지 더미를 한아름 안고 헉헉대며 등장한다. 머리 위에 !! 알림 아이콘이 깜빡인다.",
      "characters": [],
      "nextSceneId": "onboarding-s013"
    },
    {
      "id": "onboarding-s013",
      "sourceId": "S013",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:40 ~ 1:10 | 카피 등장 + 임무 부여",
      "kind": "dialogue",
      "title": "카피_헉헉… 어! 누구시죠?",
      "speaker": "카피",
      "body": "헉헉… 어! 누구시죠?",
      "backgroundKey": "townEntry",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s014"
    },
    {
      "id": "onboarding-s014",
      "sourceId": "S014",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:40 ~ 1:10 | 카피 등장 + 임무 부여",
      "kind": "stage",
      "title": "편지 하나를 떨어뜨린다.",
      "speaker": "",
      "body": "편지 하나를 떨어뜨린다.",
      "backgroundKey": "townEntry",
      "sceneDescription": "편지 하나를 떨어뜨린다.",
      "characters": [],
      "nextSceneId": "onboarding-s015"
    },
    {
      "id": "onboarding-s015",
      "sourceId": "S015",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:40 ~ 1:10 | 카피 등장 + 임무 부여",
      "kind": "dialogue",
      "title": "카피_앗! (허둥지둥)",
      "speaker": "카피",
      "body": "\"앗!\" _(허둥지둥)_",
      "backgroundKey": "townEntry",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s016"
    },
    {
      "id": "onboarding-s016",
      "sourceId": "S016",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:40 ~ 1:10 | 카피 등장 + 임무 부여",
      "kind": "dialogue",
      "title": "카피_아이다 마을의 새 입주자시군요?",
      "speaker": "카피",
      "body": "아이다 마을의 새 입주자시군요?",
      "backgroundKey": "townEntry",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s017"
    },
    {
      "id": "onboarding-s017",
      "sourceId": "S017",
      "chapter": "인트로: 마을 입주 신청",
      "section": "0:40 ~ 1:10 | 카피 등장 + 임무 부여",
      "kind": "dialogue",
      "title": "카피_우리 마을 정말 좋은 곳이에요! …요즘 조금 사정이 있긴 하지만요",
      "speaker": "카피",
      "body": "우리 마을 정말 좋은 곳이에요! …요즘 조금 사정이 있긴 하지만요.",
      "backgroundKey": "townEntry",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s018"
    },
    {
      "id": "onboarding-s018",
      "sourceId": "S018",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_맞다! 새로 오신 분은 마을에 등록부터 해야 해요.",
      "speaker": "카피",
      "body": "맞다! 새로 오신 분은 마을에 등록부터 해야 해요.",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s019"
    },
    {
      "id": "onboarding-s019",
      "sourceId": "S019",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_여기 입구 AI 친구가 도와줄 거예요.",
      "speaker": "카피",
      "body": "여기 입구 AI 친구가 도와줄 거예요.",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s020"
    },
    {
      "id": "onboarding-s020",
      "sourceId": "S020",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_…아마도요?",
      "speaker": "카피",
      "body": "…아마도요?",
      "backgroundKey": "townRegistration",
      "sceneDescription": "살짝 자신 없는 표정",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s021"
    },
    {
      "id": "onboarding-s021",
      "sourceId": "S021",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "입구 AI_어서 오세요! 음… 당신은 오이를 좋아하는 8살 키키시죠?",
      "speaker": "입구 AI",
      "body": "어서 오세요! 음… 당신은 오이를 좋아하는 8살 키키시죠?",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "입구-ai",
          "name": "입구 AI",
          "position": "right",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s022"
    },
    {
      "id": "onboarding-s022",
      "sourceId": "S022",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "플레이어_어…? 아닌데?",
      "speaker": "플레이어",
      "body": "어…? 아닌데?",
      "backgroundKey": "townRegistration",
      "sceneDescription": "클릭으로 진행",
      "characters": [
        {
          "id": "플레이어",
          "name": "플레이어",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s023"
    },
    {
      "id": "onboarding-s023",
      "sourceId": "S023",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_어머! 또 저러네!",
      "speaker": "카피",
      "body": "어머! 또 저러네!",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s024"
    },
    {
      "id": "onboarding-s024",
      "sourceId": "S024",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "입구 AI_그럼… 양말을 모으는 12살 토토?",
      "speaker": "입구 AI",
      "body": "그럼… 양말을 모으는 12살 토토?",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "입구-ai",
          "name": "입구 AI",
          "position": "right",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s025"
    },
    {
      "id": "onboarding-s025",
      "sourceId": "S025",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "플레이어_그것도 아니야!",
      "speaker": "플레이어",
      "body": "그것도 아니야!",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "플레이어",
          "name": "플레이어",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s026"
    },
    {
      "id": "onboarding-s026",
      "sourceId": "S026",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "입구 AI_음… 자료가 없어서 그럴듯하게 말해봤어요…",
      "speaker": "입구 AI",
      "body": "음… 자료가 없어서 그럴듯하게 말해봤어요…",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "입구-ai",
          "name": "입구 AI",
          "position": "right",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s027"
    },
    {
      "id": "onboarding-s027",
      "sourceId": "S027",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_이래선 안 되겠다. 제가 직접 여쭤볼게요!",
      "speaker": "카피",
      "body": "이래선 안 되겠다. 제가 직접 여쭤볼게요!",
      "backgroundKey": "townRegistration",
      "sceneDescription": "한숨",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s028"
    },
    {
      "id": "onboarding-s028",
      "sourceId": "S028",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_제가 마을사무소에 정확히 전달할 테니까요.",
      "speaker": "카피",
      "body": "제가 마을사무소에 정확히 전달할 테니까요.",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s030"
    },
    {
      "id": "onboarding-s029",
      "sourceId": "S029",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "ui",
      "title": "📝 닉네임 입력",
      "speaker": "",
      "body": "📝 닉네임 입력",
      "backgroundKey": "townRegistration",
      "sceneDescription": "대본 소제목 기반 UI/분기 장면",
      "characters": [],
      "placeholder": true,
      "nextSceneId": "onboarding-s033"
    },
    {
      "id": "onboarding-s030",
      "sourceId": "S030",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_당신은 누구신가요?",
      "speaker": "카피",
      "body": "당신은 누구신가요?",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s029"
    },
    {
      "id": "onboarding-s031",
      "sourceId": "S031",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "interaction",
      "title": "플레이어 입력/진행",
      "speaker": "플레이어",
      "body": "플레이어 입력",
      "backgroundKey": "townRegistration",
      "sceneDescription": "입력 또는 진행 상태",
      "characters": [
        {
          "id": "플레이어",
          "name": "플레이어",
          "position": "left",
          "speaking": false
        }
      ],
      "placeholder": true,
      "nextSceneId": "onboarding-s032"
    },
    {
      "id": "onboarding-s032",
      "sourceId": "S032",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "ui",
      "title": "🔑 체험용 마을 암호 입력",
      "speaker": "",
      "body": "🔑 체험용 마을 암호 입력",
      "backgroundKey": "townRegistration",
      "sceneDescription": "대본 소제목 기반 UI/분기 장면",
      "characters": [],
      "placeholder": true,
      "nextSceneId": "onboarding-s033"
    },
    {
      "id": "onboarding-s033",
      "sourceId": "S033",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_마을 안에서만 쓰는 암호도 정해볼까요?",
      "speaker": "카피",
      "body": "마을 안에서만 쓰는 암호도 정해볼까요?",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s034"
    },
    {
      "id": "onboarding-s034",
      "sourceId": "S034",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_중요한 약속! 이건 진짜 비밀번호가 아니에요. 평소에 쓰는 비밀번",
      "speaker": "카피",
      "body": "중요한 약속! 이건 진짜 비밀번호가 아니에요. 평소에 쓰는 비밀번호는 절대 넣지 않기로 해요.",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s035"
    },
    {
      "id": "onboarding-s035",
      "sourceId": "S035",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "interaction",
      "title": "플레이어 입력/진행",
      "speaker": "플레이어",
      "body": "플레이어 입력",
      "backgroundKey": "townRegistration",
      "sceneDescription": "입력 또는 진행 상태",
      "characters": [
        {
          "id": "플레이어",
          "name": "플레이어",
          "position": "left",
          "speaking": false
        }
      ],
      "placeholder": true,
      "nextSceneId": "onboarding-s037"
    },
    {
      "id": "onboarding-s036",
      "sourceId": "S036",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "ui",
      "title": "🎨 취향 정보 입력",
      "speaker": "",
      "body": "🎨 취향 정보 입력",
      "backgroundKey": "townRegistration",
      "sceneDescription": "대본 소제목 기반 UI/분기 장면",
      "characters": [],
      "placeholder": true,
      "nextSceneId": "onboarding-s037"
    },
    {
      "id": "onboarding-s037",
      "sourceId": "S037",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_좋아하는 색깔이랑 음식도 알려주실래요?",
      "speaker": "카피",
      "body": "좋아하는 색깔이랑 음식도 알려주실래요?",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s038"
    },
    {
      "id": "onboarding-s038",
      "sourceId": "S038",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_이게 다… AI가 제대로 모르는 상태에서 말해버려서 그래요.",
      "speaker": "카피",
      "body": "이게 다… AI가 제대로 모르는 상태에서 말해버려서 그래요.",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s039"
    },
    {
      "id": "onboarding-s039",
      "sourceId": "S039",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_AI는 자료가 부족해도 그럴듯하게 말할 수 있어요. 그래서 주민 카드처럼 정확한 근거가 필요해요.",
      "speaker": "카피",
      "body": "AI는 자료가 부족해도 그럴듯하게 말할 수 있어요. 그래서 주민 카드처럼 정확한 근거가 필요해요.",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s042"
    },
    {
      "id": "onboarding-s040",
      "sourceId": "S040",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "stage",
      "title": "플레이어 머리 위에 ❓ 말풍선",
      "speaker": "",
      "body": "플레이어 머리 위에 ❓ 말풍선",
      "backgroundKey": "townRegistration",
      "sceneDescription": "에셋 작업용: 카피가 주민 카드에 적힌 정보를 확인하는 장면",
      "characters": [],
      "nextSceneId": "onboarding-s041"
    },
    {
      "id": "onboarding-s041",
      "sourceId": "S041",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_AI는 자료가 부족해도 그럴듯하게 말할 수 있어요. 그래서 근거가",
      "speaker": "카피",
      "body": "AI는 자료가 부족해도 그럴듯하게 말할 수 있어요. 그래서 근거가 있는지 확인해야 해요.",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s042"
    },
    {
      "id": "onboarding-s042",
      "sourceId": "S042",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_이 마을, 왜 자꾸 이러는 걸까요…",
      "speaker": "카피",
      "body": "이 마을, 왜 자꾸 이러는 걸까요…",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s043"
    },
    {
      "id": "onboarding-s043",
      "sourceId": "S043",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_새로 오셨으니까, 저쪽에 가이드 아이가 마을 안내를 도와줄 거예요",
      "speaker": "카피",
      "body": "새로 오셨으니까, 저쪽에 가이드 \"아이\"가 마을 안내를 도와줄 거예요!",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s045"
    },
    {
      "id": "onboarding-s044",
      "sourceId": "S044",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "stage",
      "title": "주민 카드를 가방에 소중히 넣음",
      "speaker": "",
      "body": "주민 카드를 가방에 소중히 넣음",
      "backgroundKey": "townRegistration",
      "sceneDescription": "에셋 작업용: 카피가 주민 카드를 가방에 소중히 넣는 장면",
      "characters": [],
      "nextSceneId": "onboarding-s045"
    },
    {
      "id": "onboarding-s045",
      "sourceId": "S045",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_이 주민 카드는 마을사무소까지 제가 꼭 전달할게요!",
      "speaker": "카피",
      "body": "이 주민 카드는 마을사무소까지 제가 꼭 전달할게요!",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s046"
    },
    {
      "id": "onboarding-s046",
      "sourceId": "S046",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_약속! AI가 또 헷갈리지 않게요!",
      "speaker": "카피",
      "body": "약속! AI가 또 헷갈리지 않게요!",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s047"
    },
    {
      "id": "onboarding-s047",
      "sourceId": "S047",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_앗! 3번지 택배! 저 먼저 가볼게요—!",
      "speaker": "카피",
      "body": "앗! 3번지 택배! 저 먼저 가볼게요—!",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s048"
    },
    {
      "id": "onboarding-s048",
      "sourceId": "S048",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "stage",
      "title": "편지 더미를 안고 다다다 뛰어감. 멀리서 소리",
      "speaker": "",
      "body": "편지 더미를 안고 다다다 뛰어감. 멀리서 소리",
      "backgroundKey": "townRegistration",
      "sceneDescription": "편지 더미를 안고 다다다 뛰어감. 멀리서 소리",
      "characters": [],
      "nextSceneId": "onboarding-s049"
    },
    {
      "id": "onboarding-s049",
      "sourceId": "S049",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:10 ~ 1:40 | 체험용 마을 등록",
      "kind": "dialogue",
      "title": "카피_지각이다아아—!",
      "speaker": "카피",
      "body": "지각이다아아—!",
      "backgroundKey": "townRegistration",
      "characters": [
        {
          "id": "카피",
          "name": "카피",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s050"
    },
    {
      "id": "onboarding-s050",
      "sourceId": "S050",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "stage",
      "title": "차분한 BGM 페이드인. 다람쥐 아이가 폴짝 등장한다.",
      "speaker": "",
      "body": "차분한 BGM 페이드인. 다람쥐 아이가 폴짝 등장한다.",
      "backgroundKey": "townMissionMap",
      "sceneDescription": "차분한 BGM 페이드인. 다람쥐 아이가 폴짝 등장한다.",
      "characters": [],
      "nextSceneId": "onboarding-s051"
    },
    {
      "id": "onboarding-s051",
      "sourceId": "S051",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "dialogue",
      "title": "아이_안녕! 난 아이야. 너의 안내를 맡았어.",
      "speaker": "아이",
      "body": "안녕! 난 아이야. 너의 안내를 맡았어.",
      "backgroundKey": "townMissionMap",
      "characters": [
        {
          "id": "아이",
          "name": "아이",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s052"
    },
    {
      "id": "onboarding-s052",
      "sourceId": "S052",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "stage",
      "title": "마을 지도 펼침 — 세 곳이 흐릿하게 표시됨: 🐶 동물보호소 /",
      "speaker": "",
      "body": "마을 지도 펼침 — 세 곳이 흐릿하게 표시됨: 🐶 동물보호소 / ✉️ 우체국 / 🏛️ 마을사무소",
      "backgroundKey": "townMissionMap",
      "sceneDescription": "마을 지도 펼침 — 세 곳이 흐릿하게 표시됨: 🐶 동물보호소 / ✉️ 우체국 / 🏛️ 마을사무소",
      "characters": [],
      "nextSceneId": "onboarding-s053"
    },
    {
      "id": "onboarding-s053",
      "sourceId": "S053",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "dialogue",
      "title": "아이_사실 우리 마을, 요즘 AI 친구들이 좀 헷갈려 해.",
      "speaker": "아이",
      "body": "사실 우리 마을, 요즘 AI 친구들이 좀 헷갈려 해.",
      "backgroundKey": "townMissionMap",
      "characters": [
        {
          "id": "아이",
          "name": "아이",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s054"
    },
    {
      "id": "onboarding-s054",
      "sourceId": "S054",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "dialogue",
      "title": "아이_함께 둘러봐주면 마을이 다시 좋아질 거야.",
      "speaker": "아이",
      "body": "함께 둘러봐주면 마을이 다시 좋아질 거야.",
      "backgroundKey": "townMissionMap",
      "characters": [
        {
          "id": "아이",
          "name": "아이",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s055"
    },
    {
      "id": "onboarding-s055",
      "sourceId": "S055",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "stage",
      "title": "잠깐 멈춤. 진지하지만 따뜻한 톤",
      "speaker": "",
      "body": "잠깐 멈춤. 진지하지만 따뜻한 톤",
      "backgroundKey": "townMissionMap",
      "sceneDescription": "잠깐 멈춤. 진지하지만 따뜻한 톤",
      "characters": [],
      "nextSceneId": "onboarding-s056"
    },
    {
      "id": "onboarding-s056",
      "sourceId": "S056",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "dialogue",
      "title": "아이_그리고 한 가지 약속해줘.",
      "speaker": "아이",
      "body": "그리고 한 가지 약속해줘.",
      "backgroundKey": "townMissionMap",
      "characters": [
        {
          "id": "아이",
          "name": "아이",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s057"
    },
    {
      "id": "onboarding-s057",
      "sourceId": "S057",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "dialogue",
      "title": "아이_AI가 답을 줘도, 왜 그런 답을 했는지 한 번 더 봐주는 거야.",
      "speaker": "아이",
      "body": "AI가 답을 줘도, 왜 그런 답을 했는지 한 번 더 봐주는 거야.",
      "backgroundKey": "townMissionMap",
      "characters": [
        {
          "id": "아이",
          "name": "아이",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s058"
    },
    {
      "id": "onboarding-s058",
      "sourceId": "S058",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "dialogue",
      "title": "아이_그게 마을을 구하는 진짜 방법이거든.",
      "speaker": "아이",
      "body": "그게 마을을 구하는 진짜 방법이거든.",
      "backgroundKey": "townMissionMap",
      "characters": [
        {
          "id": "아이",
          "name": "아이",
          "position": "left",
          "speaking": true
        }
      ],
      "nextSceneId": "onboarding-s059"
    },
    {
      "id": "onboarding-s059",
      "sourceId": "S059",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "stage",
      "title": "튜토리얼 UI 등장 — 이동·상호작용 키 안내",
      "speaker": "",
      "body": "튜토리얼 UI 등장 — 이동·상호작용 키 안내",
      "backgroundKey": "townMissionMap",
      "sceneDescription": "튜토리얼 UI 등장 — 이동·상호작용 키 안내",
      "characters": [],
      "nextSceneId": "onboarding-s060"
    },
    {
      "id": "onboarding-s060",
      "sourceId": "S060",
      "chapter": "인트로: 마을 입주 신청",
      "section": "1:40 ~ 2:00 | 아이 등장 + 미션 명확화",
      "kind": "dialogue",
      "title": "아이_자, 그럼 첫 번째 장소로 가볼까?",
      "speaker": "아이",
      "body": "자, 그럼 첫 번째 장소로 가볼까?",
      "backgroundKey": "townMissionMap",
      "characters": [
        {
          "id": "아이",
          "name": "아이",
          "position": "left",
          "speaking": true
        }
      ]
    }
  ]

export function getInitialOnboardingStoryScene() {
  return ONBOARDING_STORY_SCENES[0]
}

export function getOnboardingStoryScene(sceneId: string) {
  return ONBOARDING_STORY_SCENES.find((scene) => scene.id === sceneId) ?? getInitialOnboardingStoryScene()
}

function shouldSkipOnboardingScene(scene: StoryScene) {
  return scene.kind === 'stage' || shouldSkipOnboardingVisualBeatInPlayback(scene)
}

export function getNextOnboardingStorySceneId(sceneId: string) {
  let nextSceneId = getOnboardingStoryScene(sceneId).nextSceneId ?? null

  while (nextSceneId) {
    const nextScene = getOnboardingStoryScene(nextSceneId)
    if (!shouldSkipOnboardingScene(nextScene)) return nextSceneId
    nextSceneId = nextScene.nextSceneId ?? null
  }

  return null
}

export function getPreviousOnboardingStorySceneId(sceneId: string) {
  let previousSceneId = ONBOARDING_STORY_SCENES.find((scene) => scene.nextSceneId === sceneId)?.id ?? null

  while (previousSceneId) {
    const previousScene = getOnboardingStoryScene(previousSceneId)
    if (!shouldSkipOnboardingScene(previousScene)) return previousSceneId
    previousSceneId = ONBOARDING_STORY_SCENES.find((scene) => scene.nextSceneId === previousSceneId)?.id ?? null
  }

  return null
}

export function getOnboardingRegistrationStep(sceneId: string): OnboardingRegistrationStep | null {
  if (sceneId === 'onboarding-s011-character') return 'character'
  if (sceneId === 'onboarding-s029') return 'nickname'
  if (sceneId === 'onboarding-s035') return 'password'
  if (sceneId === 'onboarding-s038') return 'preference'

  return null
}
