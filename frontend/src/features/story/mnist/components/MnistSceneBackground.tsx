import postOfficeBackground from '@/assets/images/story/mnist/story-mnist-post-office-background.png'

export default function MnistSceneBackground() {
  return (
    <div
      className="story-mnist-background"
      style={{ backgroundImage: `url(${postOfficeBackground})` }}
      aria-hidden="true"
    />
  )
}
