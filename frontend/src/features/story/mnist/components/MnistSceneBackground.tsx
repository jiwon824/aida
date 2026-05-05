import postOfficeBackground from '@/assets/images/story/mnist/story-mnist-post-office-background.png'
import postOfficeBot from '@/assets/images/story/mnist/postoffice_bot.png'
import postOfficeBotWink from '@/assets/images/story/mnist/postoffice_bot_wink.png'

export default function MnistSceneBackground() {
  return (
    <div
      className="story-mnist-background"
      style={{ backgroundImage: `url(${postOfficeBackground})` }}
      aria-hidden="true"
    >
      <img className="story-mnist-post-office-bot idle" src={postOfficeBot} alt="" />
      <img className="story-mnist-post-office-bot wink" src={postOfficeBotWink} alt="" />
    </div>
  )
}
