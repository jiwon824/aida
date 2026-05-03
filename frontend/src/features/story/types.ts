export type StorySceneKind = 'dialogue' | 'mission' | 'choice' | 'result'

export type StoryChoice = {
  id: string
  label: string
  nextSceneId: string
  feedback: string
}

export type StoryScene = {
  id: string
  chapter: string
  kind: StorySceneKind
  title: string
  speaker: string
  body: string
  mission?: string
  choices?: StoryChoice[]
  nextSceneId?: string
}
