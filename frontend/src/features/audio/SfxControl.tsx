import { useLocation } from 'react-router-dom'

import { shouldShowBgmControl } from './bgmControlVisibility'
import { useSfxControls } from './SfxProvider'

export default function SfxControl() {
  const location = useLocation()
  const { sfxMuted, sfxVolume, setSfxMuted, setSfxVolume, toggleSfxMuted } = useSfxControls()

  if (!shouldShowBgmControl(location.pathname)) return null

  const volumePercent = Math.round(sfxVolume * 100)

  return (
    <div className="sfx-control" aria-label="효과음 조절">
      <button
        type="button"
        className="bgm-control-toggle"
        aria-label={sfxMuted ? '효과음 켜기' : '효과음 끄기'}
        aria-pressed={sfxMuted}
        onClick={toggleSfxMuted}
      >
        {sfxMuted ? '×' : '♬'}
      </button>
      <div className="bgm-control-panel">
        <label className="bgm-control-slider-label">
          <span>효과음</span>
          <input
            aria-label="효과음 볼륨"
            className="bgm-control-slider"
            max="100"
            min="0"
            onChange={(event) => {
              const nextVolume = Number(event.currentTarget.value) / 100
              setSfxVolume(nextVolume)
              if (nextVolume > 0) setSfxMuted(false)
            }}
            type="range"
            value={sfxMuted ? 0 : volumePercent}
          />
        </label>
        <button
          type="button"
          className="bgm-control-mute"
          aria-label={sfxMuted ? '음소거 해제' : '음소거'}
          onClick={() => setSfxMuted(!sfxMuted)}
        >
          {sfxMuted ? '켜기' : '끄기'}
        </button>
      </div>
    </div>
  )
}
