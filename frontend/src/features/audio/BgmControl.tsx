import { useLocation } from 'react-router-dom'

import { useBgmControls } from './BgmProvider'
import { shouldShowBgmControl } from './bgmControlVisibility'

export default function BgmControl() {
  const location = useLocation()
  const { muted, volume, setMuted, setVolume, toggleMuted } = useBgmControls()

  if (!shouldShowBgmControl(location.pathname)) return null

  const volumePercent = Math.round(volume * 100)

  return (
    <div className="bgm-control" aria-label="배경음악 조절">
      <button
        type="button"
        className="bgm-control-toggle"
        aria-label={muted ? '배경음악 켜기' : '배경음악 끄기'}
        aria-pressed={muted}
        onClick={toggleMuted}
      >
        {muted ? '×' : '♪'}
      </button>
      <div className="bgm-control-panel">
        <label className="bgm-control-slider-label">
          <span>배경음악</span>
          <input
            aria-label="배경음악 볼륨"
            className="bgm-control-slider"
            max="100"
            min="0"
            onChange={(event) => {
              const nextVolume = Number(event.currentTarget.value) / 100
              setVolume(nextVolume)
              if (nextVolume > 0) setMuted(false)
            }}
            type="range"
            value={muted ? 0 : volumePercent}
          />
        </label>
        <button
          type="button"
          className="bgm-control-mute"
          aria-label={muted ? '음소거 해제' : '음소거'}
          onClick={() => setMuted(!muted)}
        >
          {muted ? '켜기' : '끄기'}
        </button>
      </div>
    </div>
  )
}
