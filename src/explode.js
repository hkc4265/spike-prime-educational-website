import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const STILL_W = 800 // the subsystem stills are 800x600

// Lay the video over `anchor` (the part's still image) so the still's 800x600 area inside the
// taller video lands exactly on the still: same scale, same place, then the parts fly apart.
export function useOverlay(video, anchor, frame) {
  useLayoutEffect(() => {
    const v = video.current
    const a = anchor.current
    if (!v || !a || !frame) return
    const place = () => {
      const k = a.offsetWidth / STILL_W
      if (!k) return
      Object.assign(v.style, {
        left: `${a.offsetLeft - frame.x * k}px`,
        top: `${a.offsetTop - frame.y * k}px`,
        width: `${frame.w * k}px`,
        height: `${frame.h * k}px`,
      })
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(a)
    return () => ro.disconnect()
  }, [video, anchor, frame])
}

// Each exploded-view video carries its timing in parts.js (seconds, 24 fps renders):
//   apart  [from, to]  played when opened; `to` null plays to the end and holds the last frame
//   back   [from, to]  played when closed; omitted = the video just fades away (it ends apart)
//   held   a frame where it is fully apart, shown instead of playing under reduced motion
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// `open` drives the video; `shown` stays true until a reassembly has finished playing,
// so the still image only comes back once the parts are together again.
export function useExplode(open, timing) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  const wasOpen = useRef(false)

  useEffect(() => {
    const v = ref.current
    if (!v || !timing || open === wasOpen.current) return
    wasOpen.current = open
    v.muted = true // React does not reflect `muted` as an attribute; play() needs it

    if (reducedMotion()) {
      v.pause()
      v.currentTime = open ? timing.held : 0
      setShown(open)
      return
    }
    if (!open && !timing.back) {
      v.pause()
      setShown(false)
      return
    }

    const [from, to] = open ? timing.apart : timing.back
    const stop = () => {
      v.pause()
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('ended', stop)
      if (!open) setShown(false)
    }
    const onTime = () => to != null && v.currentTime >= to && stop()
    if (open) setShown(true)
    v.currentTime = from
    v.addEventListener('timeupdate', onTime)
    v.addEventListener('ended', stop)
    v.play().catch(() => {})
    return () => {
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('ended', stop)
    }
  }, [open, timing])

  return { ref, shown }
}
