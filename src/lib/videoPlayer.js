// Phone version of the opening film: a real video, played by the phone's video hardware.
//
// Why: on phones the scroll-scrubbed image sequence had to decode a picture for every step of a thumb flick,
// and fell behind on real Android phones (laggy), while frames small enough to keep up looked soft. A video
// plays at full sharpness and full smoothness on any phone. The trade: scrolling starts the film and it plays
// at its own pace (faster, up to 2.5x, if the reader scrolls ahead of it) instead of following the thumb.
//
// Same interface as createFramePlayer (tick, seek, setStage, setStages, setActive, destroy), so the film
// section drives either one.
//
// The video is the upright slice x 45%..88% of the 16:9 film (1104x1440, scripts/make-phone-video.sh).
// `aim(progress)` returns which fraction of the full 16:9 frame to centre on screen at that point of the film.
export const PHONE_SLICE = [0.45, 0.88]

export function createVideoPlayer(video, { count, aim, onFirstDraw }) {
  let wanted = 0 // how far the reader has scrolled through the film, 0..1
  let scrubOnly = false // if the browser refuses to play (e.g. a power saver), follow the scroll instead
  let destroyed = false
  let lastX = null
  let active = true
  const stats = { plays: 0, scrub: false }
  if (typeof window !== 'undefined') window.__filmVideo = stats

  // Place the video so the aimed point sits mid-screen. Only a transform changes per frame (compositor only).
  const place = (progress) => {
    const box = video.parentElement
    const W = box.clientWidth
    const H = box.clientHeight
    const w = (H * 1104) / 1440
    if (video.style.width !== `${w}px`) video.style.width = `${w}px`
    const g = (aim(progress) - PHONE_SLICE[0]) / (PHONE_SLICE[1] - PHONE_SLICE[0])
    const x = Math.round(Math.min(0, Math.max(W - w, W / 2 - g * w)) * 2) / 2
    if (x !== lastX) {
      lastX = x
      video.style.transform = `translate3d(${x}px,0,0)`
    }
  }

  const onLoaded = () => {
    place(0)
    if (onFirstDraw) { onFirstDraw(); onFirstDraw = null }
  }
  if (video.readyState >= 2) onLoaded()
  else video.addEventListener('loadeddata', onLoaded, { once: true })

  return {
    tick() {
      if (destroyed || !active) return
      const d = video.duration
      if (!d) return
      const progress = video.currentTime / d
      if (wanted < 0.004) {
        // back at the top: rewind under the hero copy, ready to play again
        if (!video.paused) video.pause()
        if (video.currentTime > 0 && !video.seeking) video.currentTime = 0
      } else if (scrubOnly) {
        if (!video.seeking && Math.abs(progress - wanted) > 0.01) video.currentTime = wanted * d
      } else if (video.paused && !video.ended && progress < 0.995) {
        stats.plays++
        video.play().catch(() => { scrubOnly = true; stats.scrub = true })
      }
      // scrolled well ahead of the film: speed it up to catch up, smoothly
      const behind = wanted - progress
      const rate = behind > 0.08 ? Math.min(2.5, 1 + (behind - 0.08) * 5) : 1
      if (Math.abs(video.playbackRate - rate) > 0.05) video.playbackRate = rate
      place(progress)
    },
    seek(frame) {
      wanted = Math.max(0, Math.min(1, frame / (count - 1)))
    },
    setStage() {},
    setStages() { lastX = null },
    setActive(on) {
      active = on
      if (!on && !video.paused) video.pause()
    },
    destroy() {
      destroyed = true
      video.pause()
    },
  }
}
