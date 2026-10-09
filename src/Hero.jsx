import React, { useMemo, useRef, useState } from 'react'
import { parts, FULL } from './parts.js'
import Lightbox from './Lightbox.jsx'

const RETURN_MS = 1200 // after the pointer leaves a callout, go back to the full robot

const mq = (q) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q) : { matches: false })

export default function Hero() {
  // A #key in the URL (e.g. /#touch) opens that part directly.
  const pinned = parts.find((p) => p.key === window.location.hash.slice(1))?.key
  const [active, setActive] = useState(pinned || FULL.key)
  const [tune] = useState(() => new URLSearchParams(window.location.search).has('tune'))
  const [click, setClick] = useState(null)
  const [lightbox, setLightbox] = useState(null) // key the full-screen view opened on
  const returnTimer = useRef(0)

  const images = useMemo(() => [FULL, ...parts], [])

  // Hover swaps the view on desktop; phones and touch screens have no hover, so a tap selects.
  const canHover = !mq('(max-width: 720px)').matches && !mq('(hover: none)').matches

  const enter = (key) => {
    if (tune) return
    window.clearTimeout(returnTimer.current)
    setActive(key)
  }
  const leave = () => {
    if (tune) return
    window.clearTimeout(returnTimer.current)
    returnTimer.current = window.setTimeout(() => setActive(FULL.key), RETURN_MS)
  }
  // Desktop: the view already follows hover, so a click jumps down to that part's section.
  const tap = (key) => {
    if (!canHover) setActive(key)
    else if (!tune) document.getElementById(key)?.scrollIntoView()
  }

  // Clicking the robot itself opens the full-screen viewer on whatever it is showing, as on the 4414 binder.
  const open = () => {
    if (tune) return
    window.clearTimeout(returnTimer.current)
    setLightbox(active)
  }

  const onStageClick = (e) => {
    if (!tune) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (((e.clientX - r.left) / r.width) * 100).toFixed(1)
    const y = (((e.clientY - r.top) / r.height) * 100).toFixed(1)
    setClick(`${x}, ${y}`)
    navigator.clipboard?.writeText(`${x}, ${y}`).catch(() => {})
  }

  return (
    <section className="bleed cream">
      <div className="hero" id="hero">
        <div className="eyebrow">LEGO SPIKE Prime | Technical Binder</div>
        <h1>SUMO BOT</h1>

        <div className="hero-stage">
          <div className={'hero-stage-inner' + (tune ? ' tuning' : '')} onClick={onStageClick}>
            <div className="hero-stage-images">
              {images.map((im) => {
                const on = im.key === active
                return (
                  <img
                    key={im.key}
                    className={on ? 'active' : ''}
                    src={im.image}
                    alt={im.alt || im.title}
                    decoding="async"
                    loading={im.key === FULL.key ? 'eager' : 'lazy'}
                    fetchPriority={im.key === FULL.key ? 'high' : 'low'}
                    role={on ? 'button' : undefined}
                    tabIndex={on && !tune ? 0 : -1}
                    title={on && !tune ? 'Open full screen' : undefined}
                    onClick={on ? open : undefined}
                    onKeyDown={on ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open()) : undefined}
                  />
                )
              })}
            </div>

            <svg className="hero-stage-leaders" aria-hidden="true">
              {parts.map((p) => (
                <line
                  key={p.key}
                  className={'leader-line' + (p.key === active ? ' is-active' : '')}
                  x1={`${p.lx}%`}
                  y1={`${p.ly}%`}
                  x2={`${p.dx}%`}
                  y2={`${p.dy}%`}
                />
              ))}
            </svg>

            <button
              type="button"
              className={'callout callout-full' + (active === FULL.key ? ' is-active' : '')}
              onClick={() => setActive(FULL.key)}
            >
              <span className="callout-label"><span className="callout-title">{FULL.title}</span></span>
            </button>

            {parts.map((p) => (
              <button
                key={p.key}
                type="button"
                className={`callout callout-${p.side}` + (p.key === active ? ' is-active' : '')}
                style={{ '--lx': `${p.lx}%`, '--ly': `${p.ly}%`, '--dx': `${p.dx}%`, '--dy': `${p.dy}%` }}
                onMouseEnter={() => enter(p.key)}
                onMouseLeave={leave}
                onFocus={() => enter(p.key)}
                onBlur={leave}
                onClick={() => tap(p.key)}
              >
                <span className="callout-dot" />
                <span className="callout-label">
                  <span className="callout-title">{p.title}</span>
                  <span className="callout-line">{p.line}</span>
                </span>
              </button>
            ))}

            {tune && (
              <div className="tune-readout">
                Tune mode: click the stage to copy x%, y%. Last: <b>{click || 'none yet'}</b>
              </div>
            )}
          </div>
        </div>
      </div>
      {lightbox && <Lightbox views={images} initialKey={lightbox} onClose={() => setLightbox(null)} />}
    </section>
  )
}
