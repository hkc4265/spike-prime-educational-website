import React, { useEffect, useRef, useState } from 'react'
import { WALKTHROUGHS } from './walkthroughs.js'
import { asset } from './asset.js'

// A screenshot slideshow of the SPIKE app: one click per step, the thing to click ringed.
// Back/Next buttons, the step dots, or the arrow keys (while it has focus) move between steps.
export default function ClickThrough({ id }) {
  const walk = WALKTHROUGHS[id]
  const [i, setI] = useState(0)
  const root = useRef(null)
  const n = walk.steps.length
  const step = walk.steps[i]
  const go = (k) => setI(Math.max(0, Math.min(n - 1, k)))

  // warm the next screenshot so Next never flashes an empty frame
  useEffect(() => {
    const next = walk.steps[i + 1]
    if (next?.img) { const im = new Image(); im.src = asset(next.img) }
  }, [i, walk])

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { go(i + 1); e.preventDefault() }
    if (e.key === 'ArrowLeft') { go(i - 1); e.preventDefault() }
  }

  return (
    <figure className="ct" ref={root} tabIndex={0} onKeyDown={onKey} aria-roledescription="click-through" aria-label={walk.title}>
      <div className="ct-head">
        <span className="ct-title">{walk.title}</span>
        {n > 1 && <span className="ct-count">Step {i + 1} of {n}</span>}
      </div>
      <div className="ct-stage">
        {step.img ? (
          <>
            <img src={asset(step.img)} alt={`SPIKE app: ${step.text}`} width="1200" height="750" decoding="async" />
            {step.ring && (
              <span
                key={i}
                className="ct-ring"
                aria-hidden="true"
                style={{ left: `${step.ring[0]}%`, top: `${step.ring[1]}%`, width: `${step.ring[2]}%`, height: `${step.ring[3]}%` }}
              />
            )}
          </>
        ) : (
          <div className="ct-text-card"><p>{step.text}</p></div>
        )}
      </div>
      <figcaption className="ct-foot">
        <p className="ct-text" aria-live="polite">{step.img ? step.text : 'This window comes from Chrome, not the SPIKE app.'}</p>
        {n > 1 && (
          <div className="ct-nav">
            <button type="button" onClick={() => go(i - 1)} disabled={i === 0}>Back</button>
            <ol className="ct-dots">
              {walk.steps.map((s, k) => (
                <li key={k}>
                  <button type="button" aria-label={`Step ${k + 1}`} aria-current={k === i ? 'step' : undefined} onClick={() => go(k)} />
                </li>
              ))}
            </ol>
            <button type="button" className="is-next" onClick={() => go(i + 1)} disabled={i === n - 1}>Next</button>
          </div>
        )}
      </figcaption>
    </figure>
  )
}
