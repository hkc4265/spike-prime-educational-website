import React from 'react'
import { parts, PROGRAM } from './parts.js'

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

function Section({ part, index }) {
  const specs = shown(part.specs)
  return (
    <section className={'sub' + (index % 2 ? ' sub-flip' : '')} id={part.key}>
      <div className="sub-media">
        <img src={part.image} alt={part.title} width="800" height="600" loading="lazy" decoding="async" />
      </div>
      <div className="sub-body">
        <div className="eyebrow">Subsystem {String(index + 1).padStart(2, '0')}</div>
        <h2>{part.title}</h2>
        <p className="sub-uses">{part.uses}</p>
        {specs.length > 0 && (
          <dl className="specs">
            {specs.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        )}
        {part.code && <CodeCard code={part.code} />}
      </div>
    </section>
  )
}

export default function Subsystems() {
  return (
    <>
      <div className="bleed cream-2" id="subsystems">
        <div className="subs">
          {parts.map((p, i) => <Section key={p.key} part={p} index={i} />)}
        </div>
      </div>
      <div className="bleed cream" id={PROGRAM.key}>
        <section className="program">
          <div className="eyebrow">Code</div>
          <h2>{PROGRAM.title}</h2>
          <p className="sub-uses">{PROGRAM.uses}</p>
          <CodeCard code={PROGRAM.code} />
        </section>
      </div>
    </>
  )
}
