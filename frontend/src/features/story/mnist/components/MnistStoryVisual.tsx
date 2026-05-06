import postOfficeBotSrc from '@/assets/images/story/mnist/postoffice_bot.webp'
import aiIdleSrc from '@/assets/sprites/characters/ai/ai-idle.webp'
import tempUserSrc from '@/assets/sprites/characters/temp_user.webp'
import wonniIdleSrc from '@/assets/sprites/characters/wonni/wonni-idle.webp'

import MnistSceneBackground from './MnistSceneBackground'

export default function MnistStoryVisual() {
  return (
    <>
      <MnistSceneBackground />
      <div className="mnist-character mnist-character-ai" aria-hidden="true">
        <img className="mnist-character-image" src={postOfficeBotSrc} alt="" />
      </div>
      <div className="mnist-character mnist-character-wonni" aria-hidden="true">
        <img className="mnist-character-image" src={wonniIdleSrc} alt="" />
      </div>
      <div className="mnist-character mnist-character-guide" aria-hidden="true">
        <img className="mnist-character-image" src={aiIdleSrc} alt="" />
      </div>
      <div className="mnist-character mnist-character-player" aria-hidden="true">
        <img className="mnist-character-image" src={tempUserSrc} alt="" />
      </div>
    </>
  )
}
