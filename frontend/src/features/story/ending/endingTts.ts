import type { StoryScene } from '../types'
import type { StoryTtsConfig } from '../shared/hooks/useStoryTTS'

export const ENDING_STORY_TTS_BY_SOURCE_ID = {
  S261: { src: '/assets/audio/tts/ending/nami_tts/nami_audio_0.mp3' },
  S262: { src: '/assets/audio/tts/ending/nami_tts/nami_audio_1.mp3' },
  S263: { src: '/assets/audio/tts/ending/nami_tts/nami_audio_2.mp3' },
  S264: { src: '/assets/audio/tts/ending/wonni_tts/wonni_audio_0.mp3' },
  S265: { src: '/assets/audio/tts/ending/wonni_tts/wonni_audio_1.mp3' },
  S266: { src: '/assets/audio/tts/ending/wonni_tts/wonni_audio_2.mp3' },
  S267: { src: '/assets/audio/tts/ending/hoho_tts/hoho_audio_0.mp3' },
  S268: { src: '/assets/audio/tts/ending/hoho_tts/hoho_audio_1.mp3' },
  S269: { src: '/assets/audio/tts/ending/hoho_tts/hoho_audio_2.mp3' },
  S270: { src: '/assets/audio/tts/ending/capy_tts/capy_audio_0.mp3' },
  S271: { src: '/assets/audio/tts/ending/capy_tts/capy_audio_1.mp3' },
  S272: { src: '/assets/audio/tts/ending/ai_tts/ai_audio_0.mp3' },
  S273: { src: '/assets/audio/tts/ending/ai_tts/ai_audio_1.mp3' },
  S274: { src: '/assets/audio/tts/ending/ai_tts/ai_audio_2.mp3' },
  S275: { src: '/assets/audio/tts/ending/ai_tts/ai_audio_3.mp3' },
  S276: { src: '/assets/audio/tts/ending/ai_tts/ai_audio_4.mp3' },
} as const satisfies Record<string, StoryTtsConfig>

type EndingStoryTtsSourceId = keyof typeof ENDING_STORY_TTS_BY_SOURCE_ID

function isEndingStoryTtsSourceId(sourceId: string): sourceId is EndingStoryTtsSourceId {
  return sourceId in ENDING_STORY_TTS_BY_SOURCE_ID
}

export function getEndingStoryTts(
  scene: Pick<StoryScene, 'kind' | 'sourceId'>,
): StoryTtsConfig | null {
  if (scene.kind !== 'dialogue' || !scene.sourceId) return null
  if (!isEndingStoryTtsSourceId(scene.sourceId)) return null

  return ENDING_STORY_TTS_BY_SOURCE_ID[scene.sourceId]
}
