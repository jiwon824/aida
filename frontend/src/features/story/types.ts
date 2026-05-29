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
  | 'townColorLoss'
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

export type RagStoryCharacterSpriteKey =
  | 'guide_ai_idle'
  | 'guide_ai_animated_idle'
  | 'player_idle'
  | 'player_animated_idle'
  | 'hoho_idle'
  | 'hoho_plain_idle'
  | 'hoho_startle'
  | 'cappy_delivery_idle'
  | 'cappy_delivery_run'
  | 'cappy_giving_a_letter'
  | 'community_center_bot_idle'
  | 'community_center_bot_pixel_idle'
  | 'community_center_bot_failure'
  | 'community_center_bot_holding_book_idle'

export type RagStoryCharacterAnimation = 'idle' | 'run'

export type RagStoryCharacterPlacement = {
  id: string
  spriteKey: RagStoryCharacterSpriteKey
  animation: RagStoryCharacterAnimation
  /** CSS left value */
  x: string
  /** CSS bottom value */
  y: string
  width: string
  zIndex?: number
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
  visualCharacters?: RagStoryCharacterPlacement[]
  placeholder?: boolean
  mission?: string
  choices?: StoryChoice[]
  nextSceneId?: string | null
}
