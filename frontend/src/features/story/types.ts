export type StorySceneKind =
  | 'stage'
  | 'dialogue'
  | 'ui'
  | 'interaction'
  | 'mission'
  | 'choice'
  | 'result'

export type StoryBackgroundKey =
  | 'townOpening'
  | 'townEntry'
  | 'townRegistration'
  | 'townMissionMap'

export type StoryCharacterPosition = 'left' | 'center' | 'right'

export type StoryCharacter = {
  id: string
  name: string
  position: StoryCharacterPosition
  speaking?: boolean
  portraitKey?: string
}

export type StoryChoice = {
  id: string
  label: string
  nextSceneId: string
  feedback: string
}

export type StoryScene = {
  id: string
  sourceId?: string
  chapter: string
  section?: string
  kind: StorySceneKind
  title: string
  speaker: string
  body: string
  backgroundKey?: StoryBackgroundKey
  sceneDescription?: string
  characters?: StoryCharacter[]
  placeholder?: boolean
  mission?: string
  choices?: StoryChoice[]
  nextSceneId?: string
}
