import type { StoryScene } from '../types'

/**
 * RAG 스토리는 크게 두 단계로 나뉩니다.
 * - `intro`: 자료 없이 추측하는 AI를 보여주는 앞부분
 * - `complete`: RAG 체험 이후, 근거 확인과 정답 정리를 보여주는 뒷부분
 */
type RagStoryPhase = 'intro' | 'complete'

/**
 * RAG 파트 전체 장면 데이터입니다.
 *
 * 각 원소가 스토리 한 장면을 뜻하며, 화면은 이 배열의 값을 읽어
 * 제목, 화자, 대사, 다음 장면 이동 규칙을 결정합니다.
 *
 * 대사와 한국어 주석을 안전하게 유지하려면 이 파일은 UTF-8 인코딩으로 저장해야 합니다.
 */
export const RAG_STORY_SCENES: StoryScene[] = [
  {
    id: 'rag-s191',
    sourceId: 'S191',
    chapter: 'Ch.03',
    section: '6:30 ~ 7:00 | 도착 + 호호 등장',
    kind: 'stage',
    title: '마을사무소에 도착한다.',
    speaker: '',
    body: '마을사무소. 두꺼운 주민등록 책과 사무소 AI가 보인다.',
    nextSceneId: 'rag-s192',
  },
  {
    id: 'rag-s192',
    sourceId: 'S192',
    chapter: 'Ch.03',
    section: '6:30 ~ 7:00 | 도착 + 호호 등장',
    kind: 'dialogue',
    title: '호호가 반긴다.',
    speaker: '호호',
    body: '이야~! 새 입주자 분이시죠? 어서 오세요.',
    nextSceneId: 'rag-s193',
  },
  {
    id: 'rag-s193',
    sourceId: 'S193',
    chapter: 'Ch.03',
    section: '6:30 ~ 7:00 | 도착 + 호호 등장',
    kind: 'dialogue',
    title: '주민등록 책 소개',
    speaker: '호호',
    body: '여기는 마을사무소예요. 주민들 정보를 이 책에 기록해두는 곳이에요.',
    nextSceneId: 'rag-s194',
  },
  {
    id: 'rag-s194',
    sourceId: 'S194',
    chapter: 'Ch.03',
    section: '6:30 ~ 7:00 | 도착 + 호호 등장',
    kind: 'dialogue',
    title: '사무소 AI 소개',
    speaker: '호호',
    body: '마을사무소 AI 친구가 이 책을 보고 주민들을 알아본답니다.',
    nextSceneId: 'rag-s196',
  },
  {
    id: 'rag-s196',
    sourceId: 'S196',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '사무소 AI 환영 인사',
    speaker: '사무소 AI',
    body: '환영합니다! 주민 정보를 확인해드릴게요!',
    nextSceneId: 'rag-s197',
  },
  {
    id: 'rag-s197',
    sourceId: 'S197',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'stage',
    title: '책을 뒤적이는 시늉',
    speaker: '',
    body: '사무소 AI가 주민등록 책을 뒤적이는 시늉을 한다.',
    nextSceneId: 'rag-s198',
  },
  {
    id: 'rag-s198',
    sourceId: 'S198',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '첫 번째 추측',
    speaker: '사무소 AI',
    body: '당신은 올리브를 좋아하는 8살 키키시죠?',
    nextSceneId: 'rag-s199',
  },
  {
    id: 'rag-s199',
    sourceId: 'S199',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '플레이어 반응',
    speaker: '플레이어',
    body: '어?? 그거 입구에서도 들은 것 같은데?!',
    nextSceneId: 'rag-s200',
  },
  {
    id: 'rag-s200',
    sourceId: 'S200',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '두 번째 추측',
    speaker: '사무소 AI',
    body: '그럼 양말을 모으는 12살 토토?',
    nextSceneId: 'rag-s201',
  },
  {
    id: 'rag-s201',
    sourceId: 'S201',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '아이가 눈치챈다',
    speaker: '아이',
    body: '입구에서도 똑같이 이랬잖아. 기억나?',
    nextSceneId: 'rag-s202',
  },
  {
    id: 'rag-s202',
    sourceId: 'S202',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '엉뚱한 색 추측',
    speaker: '사무소 AI',
    body: '음 그럼 좋아하는 색깔은 화요일이시죠?',
    nextSceneId: 'rag-s203',
  },
  {
    id: 'rag-s203',
    sourceId: 'S203',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '플레이어가 반박한다',
    speaker: '플레이어',
    body: '화요일은 색깔이 아닌데?!',
    nextSceneId: 'rag-s204',
  },
  {
    id: 'rag-s204',
    sourceId: 'S204',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '엉뚱한 음식 추측',
    speaker: '사무소 AI',
    body: '어 그럼 좋아하는 음식은 의자?',
    nextSceneId: 'rag-s205',
  },
  {
    id: 'rag-s205',
    sourceId: 'S205',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '플레이어가 다시 반박한다',
    speaker: '플레이어',
    body: '의자를 어떻게 먹어!',
    nextSceneId: 'rag-s206',
  },
  {
    id: 'rag-s206',
    sourceId: 'S206',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '정보 부재 확인',
    speaker: '호호',
    body: '역시 주민등록 책에 새 입주자 정보가 아직 없어요.',
    nextSceneId: 'rag-s207',
  },
  {
    id: 'rag-s207',
    sourceId: 'S207',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: 'AI가 추측이었다고 말한다',
    speaker: '사무소 AI',
    body: '정보가 없어서 그냥 추측했어요',
    nextSceneId: 'rag-s208',
  },
  {
    id: 'rag-s208',
    sourceId: 'S208',
    chapter: 'Ch.03',
    section: '7:00 ~ 7:35 | 자료 없이 추측하는 AI',
    kind: 'dialogue',
    title: '학습 포인트 제시',
    speaker: '아이',
    body: '자료가 없는데 계속 맞는 척 말하고 있어',
    nextSceneId: 'rag-s209',
  },
  {
    id: 'rag-s209',
    sourceId: 'S209',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'stage',
    title: '멀리서 외침이 들린다.',
    speaker: '',
    body: '멀리서 누군가 급하게 달려오는 소리가 들린다.',
    nextSceneId: 'rag-s210',
  },
  {
    id: 'rag-s210',
    sourceId: 'S210',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'dialogue',
    title: '카피 등장',
    speaker: '카피',
    body: '잠깐만요!!',
    nextSceneId: 'rag-s211',
  },
  {
    id: 'rag-s211',
    sourceId: 'S211',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'stage',
    title: '카피가 주민 카드를 들고 도착한다.',
    speaker: '',
    body: '카피가 편지 가방을 안고 전속력으로 달려온다.',
    nextSceneId: 'rag-s212',
  },
  {
    id: 'rag-s212',
    sourceId: 'S212',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'dialogue',
    title: '늦은 이유',
    speaker: '카피',
    body: '헉 헉... 미안해요. 오늘 배달이 너무 많아서 너무 늦었어요.',
    nextSceneId: 'rag-s213',
  },
  {
    id: 'rag-s213',
    sourceId: 'S213',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'dialogue',
    title: '주민 카드 전달',
    speaker: '카피',
    body: '이거 꼭 전달한다고 약속했잖아요.',
    nextSceneId: 'rag-s214',
  },
  {
    id: 'rag-s214',
    sourceId: 'S214',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'stage',
    title: '호호가 주민 카드를 받는다.',
    speaker: '',
    body: '호호가 주민 카드를 받아 주민등록 책 옆에 올려둔다.',
    nextSceneId: 'rag-s215',
  },
  {
    id: 'rag-s215',
    sourceId: 'S215',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'dialogue',
    title: '고마움을 전한다',
    speaker: '호호',
    body: '이제야 왔네요, 카피! 정말 고마워요!',
    nextSceneId: 'rag-s216',
  },
  {
    id: 'rag-s216',
    sourceId: 'S216',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'dialogue',
    title: '약속을 지켰다',
    speaker: '카피',
    body: '약속은 꼭 지키니까요.',
    nextSceneId: 'rag-s217',
  },
  {
    id: 'rag-s217',
    sourceId: 'S217',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'dialogue',
    title: '정확한 자료가 필요하다',
    speaker: '아이',
    body: 'AI가 정확히 답하려면, 먼저 정확한 자료가 필요하구나.',
    nextSceneId: 'rag-s218',
  },
  {
    id: 'rag-s218',
    sourceId: 'S218',
    chapter: 'Ch.03',
    section: '7:35 ~ 8:00 | 카피 등장',
    kind: 'dialogue',
    title: '이제 네가 고를 차례',
    speaker: '아이',
    body: '이제 어떤 자료를 AI에게 보여줘야 할지 네가 골라보자.',
    nextSceneId: 'rag-s219',
  },
  {
    id: 'rag-s219',
    sourceId: 'S219',
    chapter: 'Ch.03',
    section: '8:00 ~ 8:45 | 자료 카드 선택 미션',
    kind: 'ui',
    title: '자료 카드 선택 미션',
    speaker: '호호',
    body: '사무소 AI가 참고할 자료가 세 장 있어요. 정확한 본인 확인을 하려면 어떤 자료를 넣어야 할까요?',
    placeholder: true,
    nextSceneId: 'rag-handoff',
  },
  {
    id: 'rag-handoff',
    chapter: 'Ch.03',
    section: '8:00 ~ 8:45 | 자료 카드 선택 미션',
    kind: 'ui',
    title: 'RAG 체험으로 이동',
    speaker: '',
    body: '이제 자료 카드를 고르는 체험으로 넘어갑니다.',
    placeholder: true,
  },
  {
    id: 'rag-s245',
    sourceId: 'S245',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'stage',
    title: '근거 보기 버튼이 나타난다.',
    speaker: '',
    body: 'AI 답변 아래에 근거 보기 버튼이 나타난다.',
    nextSceneId: 'rag-s246',
  },
  {
    id: 'rag-s246',
    sourceId: 'S246',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'dialogue',
    title: '근거를 확인하자',
    speaker: '아이',
    body: 'AI가 어떤 자료를 보고 말했는지 확인해보자.',
    nextSceneId: 'rag-s247',
  },
  {
    id: 'rag-s247',
    sourceId: 'S247',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'stage',
    title: '근거 보기를 누른다.',
    speaker: '',
    body: '플레이어가 근거 보기를 누른다.',
    nextSceneId: 'rag-s248',
  },
  {
    id: 'rag-s248',
    sourceId: 'S248',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'stage',
    title: '주민등록 책의 해당 줄이 강조된다.',
    speaker: '',
    body: '주민등록 책의 해당 줄이 반짝이며 강조된다.',
    nextSceneId: 'rag-s249',
  },
  {
    id: 'rag-s249',
    sourceId: 'S249',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'dialogue',
    title: 'AI가 근거를 설명한다.',
    speaker: '사무소 AI',
    body: '저는 이 자료를 보고 답했어요.',
    nextSceneId: 'rag-s250',
  },
  {
    id: 'rag-s250',
    sourceId: 'S250',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'dialogue',
    title: '정확한 확인',
    speaker: '사무소 AI',
    body: '당신은 [닉네임]님이시네요.',
    nextSceneId: 'rag-s251',
  },
  {
    id: 'rag-s251',
    sourceId: 'S251',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'dialogue',
    title: '색과 음식 확인',
    speaker: '사무소 AI',
    body: '좋아하는 색깔은 [좋아하는 색], 좋아하는 음식은 [좋아하는 음식] 맞으시죠?',
    nextSceneId: 'rag-s252',
  },
  {
    id: 'rag-s252',
    sourceId: 'S252',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'dialogue',
    title: '플레이어가 답한다',
    speaker: '플레이어',
    body: '맞아!',
    nextSceneId: 'rag-s253',
  },
  {
    id: 'rag-s253',
    sourceId: 'S253',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'dialogue',
    title: '진짜 주민이 되었다',
    speaker: '호호',
    body: '이제 진짜 우리 마을 주민이에요!',
    nextSceneId: 'rag-s254',
  },
  {
    id: 'rag-s254',
    sourceId: 'S254',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'stage',
    title: '주민증이 반짝인다.',
    speaker: '',
    body: '주민증이 빛나는 애니메이션과 함께 플레이어 정보가 표시된다.',
    nextSceneId: 'rag-s255',
  },
  {
    id: 'rag-s255',
    sourceId: 'S255',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'stage',
    title: '마을에 색이 돌아온다.',
    speaker: '',
    body: '마을사무소에 색이 돌아오고 마을 전체에 색이 퍼진다.',
    nextSceneId: 'rag-s256',
  },
  {
    id: 'rag-s256',
    sourceId: 'S256',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'dialogue',
    title: '근거를 확인해야 한다',
    speaker: '아이',
    body: 'AI의 답을 볼 때는 근거를 확인해야 해.',
    nextSceneId: 'rag-s257',
  },
  {
    id: 'rag-s257',
    sourceId: 'S257',
    chapter: 'Ch.03',
    section: '8:45 ~ 9:10 | 근거 보기 + 진짜 주민 등록',
    kind: 'dialogue',
    title: '모른다고 말하는 것도 답',
    speaker: '아이',
    body: '자료에 없으면, 모른다고 말하는 게 더 정확할 때도 있어.',
    nextSceneId: 'rag-s258',
  },
  {
    id: 'rag-s258',
    sourceId: 'S258',
    chapter: 'Ch.03',
    section: '학습 확인 미니 퀴즈',
    kind: 'ui',
    title: '학습 확인',
    speaker: '',
    body: 'AI가 정확하게 답하려면 가장 중요한 건 뭐였지?',
    placeholder: true,
    nextSceneId: 'rag-s259',
  },
  {
    id: 'rag-s259',
    sourceId: 'S259',
    chapter: 'Ch.03',
    section: '학습 확인 미니 퀴즈',
    kind: 'dialogue',
    title: '정답 정리',
    speaker: '아이',
    body: '정확한 자료를 보고 답하는 것이 가장 중요해.',
  },
]

const INTRO_INITIAL_SCENE_ID = 'rag-s191'
const ENDING_INITIAL_SCENE_ID = 'rag-s245'
const OFFICE_AI_HOLDING_BOOK_START = 197
const OFFICE_AI_HOLDING_BOOK_END = 205
const OFFICE_AI_FAILURE_START = 207
const OFFICE_AI_FAILURE_END = 218

/**
 * 현재 RAG 단계에 맞는 첫 장면을 반환합니다.
 *
 * 온보딩처럼 처음부터 시작할 때는 `intro`,
 * 체험을 마치고 복귀한 뒤 엔딩만 보여줄 때는 `complete`를 사용합니다.
 */
export function getInitialRagStoryScene(phase: RagStoryPhase = 'intro'): StoryScene {
  return getRagStoryScene(phase === 'complete' ? ENDING_INITIAL_SCENE_ID : INTRO_INITIAL_SCENE_ID)
}

/**
 * 장면 ID로 실제 장면 데이터를 찾습니다.
 *
 * 방어적으로 구현되어 있어서, 잘못된 ID가 들어와도 앱이 바로 깨지지 않고
 * 첫 장면으로 되돌아가도록 기본값을 제공합니다.
 */
export function getRagStoryScene(sceneId: string): StoryScene {
  return RAG_STORY_SCENES.find((scene) => scene.id === sceneId) ?? getInitialRagStoryScene()
}

/**
 * 현재 장면 다음에 연결된 장면 ID를 반환합니다.
 * 다음 장면이 없으면 `null`을 반환해 스토리 종료 상태를 표현합니다.
 */
export function getNextRagStorySceneId(sceneId: string) {
  return getRagStoryScene(sceneId).nextSceneId ?? null
}

/**
 * 현재 장면 바로 이전 장면 ID를 반환합니다.
 *
 * 단, 엔딩 시작 장면은 독립 진입 지점이므로 뒤로 가기를 막기 위해 `null`을 반환합니다.
 */
export function getPreviousRagStorySceneId(sceneId: string) {
  const index = RAG_STORY_SCENES.findIndex((scene) => scene.id === sceneId)

  if (index <= 0) return null
  if (sceneId === ENDING_INITIAL_SCENE_ID) return null

  return RAG_STORY_SCENES[index - 1]?.id ?? null
}

export function isOfficeAiHoldingBookScene(sourceId?: string) {
  if (!sourceId?.startsWith('S')) return false

  const sceneNumber = Number(sourceId.slice(1))

  return Number.isFinite(sceneNumber)
    && sceneNumber >= OFFICE_AI_HOLDING_BOOK_START
    && sceneNumber <= OFFICE_AI_HOLDING_BOOK_END
}

export function isOfficeAiFailureScene(sourceId?: string) {
  if (!sourceId) return false

  const match = sourceId.match(/^S(\d+)$/)
  if (!match) return false

  const sceneNumber = Number(match[1])

  return Number.isFinite(sceneNumber)
    && sceneNumber >= OFFICE_AI_FAILURE_START
    && sceneNumber <= OFFICE_AI_FAILURE_END
}

/**
 * 자료 카드 체험 페이지로 넘겨주는 특수 handoff 장면인지 확인합니다.
 *
 * 이 장면은 일반 대화처럼 "다음"만 누르는 구조가 아니라
 * 실제 RAG 체험 화면으로 이동해야 하므로 별도 분기가 필요합니다.
 */
export function isRagStoryHandoffScene(sceneId: string) {
  return sceneId === 'rag-handoff'
}
