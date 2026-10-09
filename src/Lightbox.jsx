import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useExplode } from './explode.js'

const STILL = { w: 800, h: 600 } // every view is an 800x600 render from the same camera
const FADE_MS = 280
const SETTLE_MS = 450 // let the crossfade to the part's still finish before it comes apart

// One part's exploded-view video. Reports whether it is on screen so the viewer can wait for
// a reassembly before switching views.
function ExplodeVideo({ view, open, style, onShown }) {
  const explode = useExplode(open, view.explode.timing)
  useEffect(() => onShown(view.key, explode.shown), [explode.shown])
  return (
    <video
      ref={explode.ref}
      className={explode.shown ? 'active' : ''}
      src={view.explode.src}
      style={style}
      muted
      playsInline
      preload="auto"
      aria-label={`${view.title}, exploded view`}
    />
  )
}

// Full-screen viewer, as on the 4414 binder: all views stacked in one box, a tab bar along the
// bottom picks which subsystem is isolated, and Esc or the close button leaves.
// Parts with an exploded view get an Explode button above the bar; picking another tab puts
// an exploded part back together first.
export default function Lightbox({ views, initialKey, onClose }) {
  const [tab, setTab] = useState(initialKey) // selected in the bar
  const [shown, setShown] = useState(initialKey) // on screen; trails `tab` while a part reassembles
  const [open, setOpen] = useState(false)
  // the tab whose part may come apart: it has been on screen for SETTLE_MS. A key rather than a
  // flag, so a click can never let the next tab inherit "ready" for even one render.
  const [ready, setReady] = useState(null)
  const [playing, setPlaying] = useState({}) // key -> its exploded view is on screen
  const [apart, setApart] = useState(null) // key the Explode button has taken apart
  const exploders = views.filter((v) => v.explode)
  const anyPlaying = Object.values(playing).some(Boolean)
  const closeBtn = useRef(null)
  const tabs = useRef(null)
  const [indicator, setIndicator] = useState({})

  // One box for every view, big enough for the stills and every exploded-view video, so
  // switching views never changes scale and the parts have room to fly apart. Coordinates are
  // in still pixels: the still is [0, 800] x [0, 600]; a video starts at (-frame.x, -frame.y).
  const rects = [{ l: 0, t: 0, w: STILL.w, h: STILL.h }, ...exploders.map((v) => {
    const f = v.explode.frame
    return { l: -f.x, t: -f.y, w: f.w, h: f.h }
  })]
  const L = Math.min(...rects.map((r) => r.l))
  const T = Math.min(...rects.map((r) => r.t))
  const boxW = Math.max(...rects.map((r) => r.l + r.w)) - L
  const boxH = Math.max(...rects.map((r) => r.t + r.h)) - T
  const place = ({ l, t, w, h }) => ({
    left: `${((l - L) / boxW) * 100}%`,
    top: `${((t - T) / boxH) * 100}%`,
    width: `${(w / boxW) * 100}%`,
    height: `${(h / boxH) * 100}%`,
  })
  const still = place(rects[0])

  // fade in on mount; lock the page behind; focus the close button and restore focus after
  useEffect(() => {
    const before = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const raf = requestAnimationFrame(() => setOpen(true))
    closeBtn.current?.focus()
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = overflow
      before?.focus?.()
    }
  }, [])

  const close = () => {
    setOpen(false)
    window.setTimeout(onClose, FADE_MS)
  }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // the view follows the tab, except that an exploded part finishes reassembling first
  useEffect(() => {
    if (!anyPlaying && shown !== tab) setShown(tab)
  }, [anyPlaying, tab, shown])

  useEffect(() => {
    if (shown !== tab || !exploders.some((v) => v.key === tab)) {
      setReady(null)
      return
    }
    const t = window.setTimeout(() => setReady(tab), SETTLE_MS)
    return () => window.clearTimeout(t)
  }, [shown, tab])

  // slide the indicator under the selected pill
  useLayoutEffect(() => {
    const measure = () => {
      const pill = tabs.current?.querySelector('[aria-selected="true"]')
      if (pill) setIndicator({ '--ix': `${pill.offsetLeft}px`, '--iy': `${pill.offsetTop}px`, '--iw': `${pill.offsetWidth}px`, '--ih': `${pill.offsetHeight}px` })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [tab])

  const current = views.find((v) => v.key === shown)
  const onShown = (key, on) => setPlaying((p) => (p[key] === on ? p : { ...p, [key]: on }))

  return createPortal(
    <div className={'lightbox' + (open ? ' open' : '')} role="dialog" aria-modal="true" aria-label="Robot viewer">
      <div className="lightbox-actions">
        <a className="lightbox-download" href={current.image} download={`${current.title}.webp`} aria-label="Download image">
          <span aria-hidden="true">↓</span>
        </a>
        <button ref={closeBtn} className="lightbox-close" type="button" aria-label="Close viewer" onClick={close}>
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div className="lightbox-images">
        <div className="lightbox-stage" style={{ '--box-w': boxW, '--box-h': boxH }}>
          {views.map((v) => (
            <img
              key={v.key}
              className={v.key === shown && !anyPlaying ? 'active' : ''}
              src={v.image}
              alt={v.key === shown ? v.alt || v.title : ''}
              style={still}
              decoding="async"
            />
          ))}
          {exploders.map((v, i) => (
            <ExplodeVideo key={v.key} view={v} open={apart === v.key && ready === v.key && tab === v.key} style={place(rects[i + 1])} onShown={onShown} />
          ))}
        </div>
      </div>

      {exploders.some((v) => v.key === tab) && (
        <button className="lightbox-explode" type="button" aria-pressed={apart === tab} onClick={() => setApart((a) => (a === tab ? null : tab))}>
          {apart === tab ? 'Put back together' : 'Explode'}
        </button>
      )}

      <div className="lightbox-tabs" role="tablist" aria-label="Subsystems" ref={tabs} style={indicator}>
        <span className="pill-indicator" aria-hidden="true" />
        {views.map((v) => (
          <button key={v.key} className="pill" type="button" role="tab" aria-selected={v.key === tab} onClick={() => { setTab(v.key); setApart(null) }}>
            {v.title}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  )
}
