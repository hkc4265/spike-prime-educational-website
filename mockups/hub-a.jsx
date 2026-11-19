// Layout A, robot map: the full render is the index. Each dot opens the topic for that part;
// topics that are not a part (start, broadcasts, rules) sit in the panel's start view.
import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import '../src/styles.css'
import './hub.css'
import { parts, FULL } from '../src/parts.js'
import { TOPICS, CHALLENGES } from './topics.js'
import { mount, url, Tiers, Chain, Level, SearchBox, useProgressContext, START_OPEN } from './shared.jsx'

const SHORT = { hub: 'Hub', wheels: 'Wheels', ultrasonic: 'Ultrasonic', light: 'Light', touch: 'Touch', frame: 'Frame', wiring: 'Wiring' }
const topicFor = (partKey) => TOPICS.find((t) => t.onRobot.includes(partKey))
const OFF = TOPICS.filter((t) => !t.onRobot.length)

function Page() {
  const [sel, setSel] = useState(START_OPEN) // topic key
  const [hover, setHover] = useState(null) // part key under the pointer
  const topic = TOPICS.find((t) => t.key === sel)
  // the render follows the hovered part, else the first part of the selected topic
  const shown = hover || topic?.onRobot[0] || FULL.key
  const pick = (key) => { setSel(key); document.getElementById('a-panel')?.scrollIntoView({ block: 'nearest' }) }

  return (
    <>
      <div className="hub-wrap">
        <header className="a-top">
          <div>
            <h1 className="hub-h1">SUMO BOT</h1>
            <p className="lede">Pick a part of the robot to see how it is built, what it senses and the code behind it.</p>
          </div>
          <SearchBox label="Or search the binder" placeholder="edge, turn, it drives backward..." onTopic={pick} />
        </header>

        <section className="a-map" aria-label="Robot map">
          <div className="hero-stage-inner">
            <div className="hero-stage-images">
              {[FULL, ...parts].map((im) => (
                <img key={im.key} className={im.key === shown ? 'active' : ''} src={url(im.image)} alt={im.alt || im.title} />
              ))}
            </div>
            <svg className="hero-stage-leaders" aria-hidden="true">
              {parts.map((p) => (
                <line key={p.key} className={'leader-line' + (topicFor(p.key)?.key === sel || p.key === hover ? ' is-active' : '')}
                  x1={`${p.lx}%`} y1={`${p.ly}%`} x2={`${p.dx}%`} y2={`${p.dy}%`} />
              ))}
            </svg>
            {parts.map((p) => {
              const t = topicFor(p.key)
              return (
                <button key={p.key} type="button"
                  className={`callout callout-${p.side}` + (t?.key === sel || p.key === hover ? ' is-active' : '')}
                  style={{ '--lx': `${p.lx}%`, '--ly': `${p.ly}%`, '--dx': `${p.dx}%`, '--dy': `${p.dy}%` }}
                  onMouseEnter={() => setHover(p.key)} onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(p.key)} onBlur={() => setHover(null)}
                  onClick={() => pick(t.key)}
                  aria-label={`${p.title}: ${t.title}`}
                >
                  <span className="callout-dot" />
                  <span className="callout-label"><span className="callout-title">{SHORT[p.key]}</span></span>
                </button>
              )
            })}
          </div>

          <aside className="a-panel" id="a-panel" aria-live="polite">
            {topic ? <TopicPanel topic={topic} onBack={() => setSel(null)} /> : <StartPanel onPick={pick} />}
          </aside>
        </section>

        <Route />
      </div>
    </>
  )
}

function TopicPanel({ topic, onBack }) {
  return (
    <div>
      <button type="button" className="a-back" onClick={onBack}>All topics</button>
      <h2>{topic.title} {topic.level === 'Advanced' && <Level level="Advanced" />}</h2>
      <Tiers topic={topic} />
      <Chain topic={topic} />
    </div>
  )
}

function StartPanel({ onPick }) {
  return (
    <div className="a-start">
      <h2>Not on the robot</h2>
      <ul className="a-offlist">
        {OFF.map((t) => (
          <li key={t.key}>
            <button type="button" onClick={() => onPick(t.key)}>
              <strong>{t.title}</strong><Level level={t.level} />
              <span className="a-off-text">{t.surface}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Route() {
  const { done } = useProgressContext()
  return (
    <section className="a-route" aria-labelledby="a-route-title">
      <h2 className="hub-h2" id="a-route-title">Learn to code it</h2>
      <ol>
        {CHALLENGES.map((c) => (
          <li key={c.n} className={done.has(c.n) ? 'is-done' : ''}>
            <a href={url(`learn.html#challenge-${c.n}`)}><span className="r-num">{c.n}</span>{c.title}</a>
          </li>
        ))}
      </ol>
    </section>
  )
}

createRoot(document.getElementById('root')).render(mount('a', Page))
