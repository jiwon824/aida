import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { StoryScene } from '../../types'
import type { StoryProfileDraft } from '../../utils/storyProfileDraft'
import RagStoryScenePanel from './RagStoryScenePanel'

const profile: StoryProfileDraft = {
  nickname: '테스터',
  favoriteColor: '파랑',
  favoriteFood: '떡볶이',
}

function renderPanel(scene: StoryScene, options?: Partial<React.ComponentProps<typeof RagStoryScenePanel>>) {
  return renderToStaticMarkup(
    <RagStoryScenePanel
      scene={scene}
      storyProfile={profile}
      isEnding={false}
      lastFeedback=""
      savingCompletion={false}
      entryMode="authenticated"
      onAdvance={() => {}}
      onGoNext={() => {}}
      onFinishStory={() => {}}
      onMoveToRagExperience={() => {}}
      onSelectChoice={() => {}}
      {...options}
    />,
  )
}

describe('RagStoryScenePanel', () => {
  it('renders the player dialogue on the left character panel', () => {
    const html = renderPanel({
      id: 'rag-s199',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: '플레이어 반응',
      speaker: '  플레이어  ',
      body: '어? 그거 입구에서도 들은 것 같은데?!',
      nextSceneId: 'rag-s200',
    })

    expect(html).toContain('story-character-dialogue left')
    expect(html).toContain('temp_user')
    expect(html).not.toContain('story-dialogue-speaker">  플레이어  </strong>')
  })

  it('renders mapped non-player dialogue on the right character panel', () => {
    const html = renderPanel({
      id: 'rag-s192',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: '호호가 반긴다.',
      speaker: '호호',
      body: '이야~! 새 입주자 분이시죠?',
      nextSceneId: 'rag-s193',
    })

    expect(html).toContain('story-character-dialogue right')
    expect(html).toContain('hoho-idle-1')
  })

  it('falls back to the generic dialogue panel when the speaker mapping fails', () => {
    const html = renderPanel({
      id: 'rag-s999',
      chapter: 'Ch.03',
      kind: 'dialogue',
      title: '주민 등장',
      speaker: '주민',
      body: '안녕하세요.',
      nextSceneId: 'rag-s1000',
    })

    expect(html).toContain('story-scene-dialogue-panel')
    expect(html).not.toContain('story-character-dialogue')
    expect(html).toContain('주민')
  })

  it('renders the handoff placeholder action for the rag handoff scene', () => {
    const html = renderPanel({
      id: 'rag-handoff',
      chapter: 'Ch.03',
      kind: 'ui',
      title: 'RAG 체험으로 이동',
      speaker: '',
      body: '이제 자료 카드를 고르는 체험으로 넘어갑니다.',
      placeholder: true,
    })

    expect(html).toContain('RAG 페이지에서 이어집니다.')
    expect(html).toContain('체험하러 가기')
  })

  it('renders the dev skip action for the rag-s219 placeholder scene', () => {
    const scene: StoryScene = {
      id: 'rag-s219',
      sourceId: 'S219',
      chapter: 'Ch.03',
      section: '8:00 ~ 8:45 | 자료 카드 선택 미션',
      kind: 'ui',
      title: '자료 카드 선택 미션',
      speaker: '호호',
      body: '사무소 AI가 참고할 자료가 세 장 있어요.',
      placeholder: true,
      nextSceneId: 'rag-handoff',
    }

    const html = renderPanel(scene)

    expect(html).toContain('개발용으로 건너뛰기')
  })

  it('renders the evidence card for ending scenes from S248 onward', () => {
    const html = renderPanel(
      {
        id: 'rag-s248',
        sourceId: 'S248',
        chapter: 'Ch.03',
        kind: 'dialogue',
        title: '정확한 확인',
        speaker: '사무소 AI',
        body: '당신은 [닉네임]님이시네요.',
        nextSceneId: 'rag-s249',
      },
      { isEnding: true },
    )

    expect(html).toContain('근거 화면')
    expect(html).toContain('테스터')
  })
})
