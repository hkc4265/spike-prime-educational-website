// Layout B, ask first: the page opens on a question ("I'd like to", "How do I", "I'm having
// trouble with") and the topics below are a web of tiles that open in place.
import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import '../src/styles.css'
import './hub.css'
import { TOPICS, CHALLENGES } from './topics.js'
import { mount, url, Tiers, Chain, Level, SearchBox, useProgressContext, START_OPEN } from './shared.jsx'

const INTENTS = [
  ['like', 'I\'d like to', 'make the robot find its opponent', ['find the opponent', 'stay in the ring', 'opening']],
  ['how', 'How do I', 'turn 90 degrees', ['turn', 'charge', 'broadcast']],
  ['trouble', 'I\'m having trouble with', 'it drives over the line', ['drives backward', 'never charges', 'nothing happens']],
]
// two big tiles, two wide, four single: exactly 16 cells, so the 4- and 2-column grids fill with no gaps
const SIZE = { drive: 'is-big', ultrasonic: 'is-big', start: 'is-wide', messages: 'is-wide' }

function Page() {
  const [intent, setIntent] = useState('like')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(START_OPEN)
  const [, label, placeholder, tries] = INTENTS.find(([k]) => k === intent)
  const pick = (key) => { setOpen(key); requestAnimationFrame(() => document.getElementById(`b-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }

  return (
    <div className="hub-wrap">
      <section className="b-ask" aria-labelledby="b-title">
        <div>
          <h1 className="hub-h1" id="b-title">What do you need?</h1>
          <div className="b-intents" role="group" aria-label="Kind of question">
            {INTENTS.map(([k, l]) => (
              <button key={k} type="button" aria-pressed={k === intent} onClick={() => { setIntent(k); setQ('') }}>{l}</button>
            ))}
          </div>
          <SearchBox big label={`${label}...`} placeholder={placeholder} intent={intent} value={q} onChange={setQ} onTopic={pick} />
          {!q && (
            <p className="b-try">
              Try
              {tries.map((t) => <button key={t} type="button" onClick={() => setQ(t)}>{t}</button>)}
            </p>
          )}
        </div>
        <div className="b-art"><img src={url('model/full.webp')} alt="The sumo robot, three-quarter view" /></div>
      </section>

      <section className="b-topics" aria-labelledby="b-topics-title">
        <h2 className="hub-h2" id="b-topics-title">Or browse by topic</h2>
        <div className="b-grid">
          {TOPICS.map((t) => (t.key === open ? (
            <article key={t.key} id={`b-${t.key}`} className="b-open" aria-labelledby={`b-${t.key}-h`}>
              <img src={url(t.image)} alt="" />
              <div>
                <h3 id={`b-${t.key}-h`}>{t.title}</h3>
                <Tiers topic={t} />
                <button type="button" className="b-close" onClick={() => setOpen(null)}>Close</button>
              </div>
              <Chain topic={t} />
            </article>
          ) : (
            <button key={t.key} id={`b-${t.key}`} type="button" className={'b-tile ' + (SIZE[t.key] || '')} onClick={() => pick(t.key)}>
              <span className="b-tile-head"><span className="b-group">{t.group}</span>{t.level === 'Advanced' && <Level level="Advanced" />}</span>
              <h3>{t.title}</h3>
              {SIZE[t.key] && <p>{t.surface}</p>}
              <img src={url(t.image)} alt="" loading="lazy" />
            </button>
          )))}
        </div>
      </section>

      <Path />
    </div>
  )
}

function Path() {
  const { done, next } = useProgressContext()
  return (
    <section className="b-path" aria-labelledby="b-path-title">
      <h2 className="hub-h2" id="b-path-title">Or follow the learn path</h2>
      <ol className="b-route">
        {CHALLENGES.map((c) => (
          <li key={c.n} className={done.has(c.n) ? 'is-done' : c === next ? 'is-next' : ''}>
            <a href={url(`learn.html#challenge-${c.n}`)}><span className="r-num">Challenge {c.n}</span>{c.title}</a>
          </li>
        ))}
      </ol>
    </section>
  )
}

createRoot(document.getElementById('root')).render(mount('b', Page))
