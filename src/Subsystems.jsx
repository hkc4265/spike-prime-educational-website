import React, { createRef, useEffect, useMemo, useRef, useState } from 'react'
import { parts, PROGRAM } from './parts.js'
import { useOverlay } from './explode.js'

const EXPLODERS = parts.filter((p) => p.explode)
// While the middle of the viewport moves through a part's step, it comes apart over this
// stretch of the step (0 = top of the step, 1 = bottom) and stays apart after it.
const SCRUB = [0.12, 0.62]
const clamp = (x) => Math.min(1, Math.max(0, x))
// As a part comes apart it also zooms, from the still's size to its exploded parts filling
// this much of the pinned stage, but never past MAX_ZOOM (the videos are 800px wide).
const FILL = { w: 0.9, h: 0.75 }
const MAX_ZOOM = 1.9

// A part's exploded-view video over its still on the pinned stage; scroll sets its frame.
function StageVideo({ part, refs, on, onReady }) {
  useOverlay(refs.video, refs.anchor, part.explode.frame)
  return (
    <video
      ref={refs.video}
      className={on ? 'active' : ''}
      src={part.explode.scrub}
      muted
      playsInline
      preload="auto"
      onLoadedData={() => onReady(part.key)}
    />
  )
}

const shown = (specs = []) => specs.filter(([, v]) => v !== 'TODO')

function CodeCard({ code }) {
  return (
    <figure className="code-card">
      <figcaption className="code-card-title">{code.title}</figcaption>
      <a className={'code-card-blocks' + (code.wide ? ' is-wide' : '')} href={code.src} target="_blank" rel="noreferrer" title="Open full size">
        <img src={code.src} alt={`SPIKE word blocks: ${code.title}`} loading="lazy" decoding="async" />
      </a>
      <ol className="code-steps">
        {code.steps.map((s) => <li key={s}>{s}</li>)}
      </ol>
    </figure>
  )
}

function Step({ part, stepRef }) {
  const specs = shown(part.specs)
  return (
    <article className="step" id={part.key} data-key={part.key} ref={stepRef}>
      {/* phones have no pinned stage, so each step carries its own render */}
      <img className="step-media" src={part.image} alt={part.title} width="800" height="600" loading="lazy" decoding="async" />
      <h3>{part.title}</h3>
      <p className="lede">{part.uses}</p>
      {specs.length > 0 && (
        <dl className="specs">
          {specs.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      )}
      {part.code && <CodeCard code={part.code} />}
    </article>
  )
}

// Scroll story, as on the 4414 binder: the robot stays pinned on the left and shows
// whichever subsystem is being read on the right.
export default function Subsystems() {
  const [active, setActive] = useState(parts[0].key)
  const steps = useRef([])
  const section = useRef(null)
  const stage = useRef(null)
  const refs = useMemo(() => Object.fromEntries(EXPLODERS.map((p) => [p.key, { anchor: createRef(), video: createRef() }])), [])
  const [ready, setReady] = useState({}) // key -> its video has a frame to show
  const onReady = (key) => setReady((r) => (r[key] ? r : { ...r, [key]: true }))
  const videoOn = (key) => key === active && ready[key]

  // Scroll drives the exploded views: each frame, while the section is on screen, work out how
  // far the viewport's middle is through each such step and seek its video to match. It writes
  // straight to the video elements, so scrolling never re-renders React.
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const tick = () => {
      const mid = window.innerHeight / 2
      for (const p of EXPLODERS) {
        const v = refs[p.key].video.current
        const step = steps.current[parts.indexOf(p)]
        if (!v || !step || !v.duration) continue
        const r = step.getBoundingClientRect()
        let k = clamp(((mid - r.top) / r.height - SCRUB[0]) / (SCRUB[1] - SCRUB[0]))
        const [from, to] = p.explode.timing.apart
        const end = to ?? v.duration - 0.04
        const t = reduce ? (k >= 0.5 ? p.explode.timing.held : from) : from + (end - from) * k
        if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t

        // zoom: grow about the exploded parts' centre and bring them to the stage's centre
        const z = p.explode.zoom
        const st = stage.current?.getBoundingClientRect()
        const box = v.offsetParent?.getBoundingClientRect()
        if (!z || !st || !box || !v.offsetWidth) continue
        const ks = v.offsetWidth / p.explode.frame.w // video pixels -> screen pixels
        const cx = (z.x + z.w / 2) * ks
        const cy = (z.y + z.h / 2) * ks
        // horizontally the picture's column (the stage also spans the gap); vertically the stage
        const full = Math.min(MAX_ZOOM, Math.max(1, Math.min((box.width * FILL.w) / (z.w * ks), (st.height * FILL.h) / (z.h * ks))))
        const kz = reduce ? (k >= 0.5 ? 1 : 0) : k
        const dx = box.left + box.width / 2 - (box.left + v.offsetLeft + cx)
        const dy = st.top + st.height / 2 - (box.top + v.offsetTop + cy)
        v.style.transformOrigin = `${cx}px ${cy}px`
        v.style.transform = `translate(${dx * kz}px, ${dy * kz}px) scale(${1 + (full - 1) * kz})`
      }
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting) raf = requestAnimationFrame(tick)
    })
    io.observe(section.current)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [refs])

  useEffect(() => {
    // A step is "being read" while it crosses the middle band of the viewport.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.dataset.key)),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    steps.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <>
      <section className="bleed cream-2" id="subsystems" aria-labelledby="subsystems-title" ref={section}>
        <div className="story">
          <div className="story-stage" aria-hidden="true" ref={stage}>
            <div className="story-stage-images">
              {parts.map((p) => (
                <img key={p.key} ref={refs[p.key]?.anchor} className={p.key === active && !videoOn(p.key) ? 'active' : ''} src={p.image} alt="" width="800" height="600" loading="lazy" decoding="async" />
              ))}
              {EXPLODERS.map((p) => (
                <StageVideo key={p.key} part={p} refs={refs[p.key]} on={videoOn(p.key)} onReady={onReady} />
              ))}
            </div>
          </div>
          <div className="story-steps">
            <header className="story-head">
              <h2 id="subsystems-title">Subsystems</h2>
              <p className="lede">Each part of the robot, what it does in a match, and the code that drives it.</p>
            </header>
            {parts.map((p, i) => <Step key={p.key} part={p} stepRef={(el) => (steps.current[i] = el)} />)}
          </div>
        </div>
      </section>
      <section className="bleed cream-2" id={PROGRAM.key} aria-labelledby="program-title">
        <div className="program">
          <h2 id="program-title">{PROGRAM.title}</h2>
          <p className="lede">{PROGRAM.uses}</p>
          <CodeCard code={PROGRAM.code} />
        </div>
      </section>
    </>
  )
}
