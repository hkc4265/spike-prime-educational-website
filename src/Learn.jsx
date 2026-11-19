import React, { useEffect, useState } from 'react'
import { BEFORE, CHALLENGES } from './challenges.js'
import ClickThrough from './ClickThrough.jsx'
import { asset, isOffline } from './asset.js'
import BlockColorMap from './BlockColorMap.jsx'

// SPIKE's own palette colors, so a step's chip matches the category students click in the app.
const PALETTE = {
  events: ['Events', '#F5C402'],
  movement: ['Movement', '#FF4CCD'],
  moremovement: ['More Movement', '#FF4CCD'],
  control: ['Control', '#FFB515'],
  sensors: ['Sensors', '#34CCF1'],
  operators: ['Operators', '#00B94D'],
  variables: ['Variables', '#FF9835'],
}


const DAY_LABEL = { 2: 'Day 2', 3: 'Later days' }

// Ticked challenges are a per-browser convenience, so storage failing just means no ticks.
const STORE = 'learn-done'
function useDone() {
  const [done, setDone] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(STORE)) ?? []) } catch { return new Set() }
  })
  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify([...done])) } catch { /* private mode */ }
  }, [done])
  const toggle = (n) => setDone((d) => { const next = new Set(d); next.has(n) ? next.delete(n) : next.add(n); return next })
  return [done, toggle]
}

const anchor = (n) => (n === 0 ? 'start' : `challenge-${n}`)

function PathList({ done, current }) {
  const items = [[0, 'Before you start'], ...CHALLENGES.map((c) => [c.n, c.title, c.day])]
  return (
    <nav className="path" aria-label="Challenges">
      <ol>
        {items.map(([n, title, day], k) => (
          <li key={n}>
            {day && day !== items[k - 1]?.[2] && <span className="path-day">{DAY_LABEL[day]}</span>}
            <a href={`#${anchor(n)}`} aria-current={current === anchor(n) ? 'step' : undefined}>
              <span className="path-num">{n}</span>{title}
              {done.has(n) && <span className="path-tag">Done</span>}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function Challenge({ c, next, done, onToggle }) {
  return (
    <article className="challenge" id={anchor(c.n)} aria-labelledby={`${anchor(c.n)}-title`}>
      <p className="challenge-meta"><span>Challenge {c.n}</span><span>About {c.minutes} min</span></p>
      <h2 id={`${anchor(c.n)}-title`}>{c.title}</h2>
      <p className="lede">{c.goal}</p>

      <dl className="specs">
        {c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>

      {c.legend && <BlockColorMap />}

      {c.concept && (
        <aside className="concept">
          <h3>{c.concept[0]}</h3>
          <p>{c.concept[1]}</p>
        </aside>
      )}

      {c.walk && <div className="challenge-walk"><ClickThrough id={c.walk} /></div>}

      <div className={'build' + (c.code.wide ? ' is-wide' : '')}>
        <figure className="code-card">
          <figcaption className="code-card-title">Your finished program</figcaption>
          {isOffline() ? (
            // a data URL cannot be opened in a tab of its own, so the offline file shows it in place
            <div className={'code-card-blocks' + (c.code.wide ? ' is-wide' : '')}>
              <img src={asset(c.code.src)} alt={`SPIKE word blocks for challenge ${c.n}: ${c.title}`} decoding="async" />
            </div>
          ) : (
            <a className={'code-card-blocks' + (c.code.wide ? ' is-wide' : '')} href={c.code.src} target="_blank" rel="noreferrer" title="Open full size">
              <img src={c.code.src} alt={`SPIKE word blocks for challenge ${c.n}: ${c.title}`} loading="lazy" decoding="async" />
            </a>
          )}
        </figure>
        <div className="build-steps">
          <h3>Build it</h3>
          {c.from && <p className="build-from">{c.from}</p>}
          <ol>
            {c.code.steps.map(([block, cat, note]) => (
              <li key={block + note}>
                <span className="block-name">
                  <span className="block-chip" style={{ background: PALETTE[cat][1] }} aria-hidden="true" />
                  {block}
                </span>
                <span className="block-note"><span className="block-where">{PALETTE[cat][0]}.</span> {note}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="challenge-notes">
        <section className="test">
          <h3>Test it</h3>
          <p>{c.test}</p>
          <label className="done-toggle">
            <input type="checkbox" checked={done} onChange={() => onToggle(c.n)} />
            <span>It works</span>
          </label>
        </section>
        <section>
          <h3>Why it matters</h3>
          <p>{c.match}</p>
        </section>
      </div>

      <details className="stuck">
        <summary>Stuck?</summary>
        <dl>
          {c.stuck.map(([problem, fix]) => <div key={problem}><dt>{problem}</dt><dd>{fix}</dd></div>)}
        </dl>
      </details>

      <p className="further"><strong>Go further.</strong> {c.further}</p>
      {next && <a className="next-link" href={`#${anchor(next.n)}`}>Next: {next.title}</a>}
    </article>
  )
}

// Compact layout (preview: learn.html?compact): only what a pair needs to build and test is open;
// the idea behind it, why it matters, help and extras sit in fold-outs, and each block's tip
// opens when you click the block.
function CompactChallenge({ c, next, done, onToggle }) {
  const more = [
    (c.concept || c.walk) && ['How it works', (
      <>
        {c.concept && <p>{c.concept[1]}</p>}
        {c.walk && <ClickThrough id={c.walk} />}
      </>
    )],
    ['Why it matters', <p>{c.match}</p>],
    ['Stuck?', <dl className="cc-stuck">{c.stuck.map(([p, f]) => <div key={p}><dt>{p}</dt><dd>{f}</dd></div>)}</dl>],
    ['Go further', <p>{c.further}</p>],
  ].filter(Boolean)

  return (
    <article className="challenge is-compact" id={anchor(c.n)} aria-labelledby={`${anchor(c.n)}-title`}>
      <p className="challenge-meta"><span>Challenge {c.n}</span><span>About {c.minutes} min</span></p>
      <h2 id={`${anchor(c.n)}-title`}>{c.title}</h2>
      <p className="lede">{c.goal}</p>
      <ul className="cc-facts" aria-label="Numbers for this challenge">
        {c.facts.map(([k, v]) => <li key={k}><span>{k}</span> {v}</li>)}
      </ul>
      {c.legend && <BlockColorMap />}

      <div className={'build' + (c.code.wide ? ' is-wide' : '')}>
        <figure className="code-card">
          <figcaption className="code-card-title">Your finished program</figcaption>
          <div className={'code-card-blocks' + (c.code.wide ? ' is-wide' : '')}>
            <img src={asset(c.code.src)} alt={`SPIKE word blocks for challenge ${c.n}: ${c.title}`} loading="lazy" decoding="async" />
          </div>
        </figure>
        <div className="build-steps">
          <h3>Build it</h3>
          {c.from && <p className="build-from">{c.from}</p>}
          <ol className="cc-steps">
            {c.code.steps.map(([block, cat, note]) => (
              <li key={block + note}>
                <details>
                  <summary>
                    <span className="block-chip" style={{ background: PALETTE[cat][1] }} aria-hidden="true" />
                    <span className="block-name">{block}</span>
                    <span className="cc-where">{PALETTE[cat][0]}</span>
                  </summary>
                  <p>{note}</p>
                </details>
              </li>
            ))}
          </ol>
          <p className="cc-hint">Click a block for a tip.</p>
        </div>
      </div>

      <section className="cc-test">
        <h3>Test it</h3>
        <p>{c.test}</p>
        <label className="done-toggle">
          <input type="checkbox" checked={done} onChange={() => onToggle(c.n)} />
          <span>It works</span>
        </label>
      </section>

      <div className="cc-more">
        {more.map(([label, body]) => (
          <details key={label}>
            <summary>{label}</summary>
            <div className="cc-more-body">{body}</div>
          </details>
        ))}
      </div>

      {next && <a className="next-link" href={`#${anchor(next.n)}`}>Next: {next.title}</a>}
    </article>
  )
}
const COMPACT_PREVIEW = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('compact')

export default function Learn() {
  const [done, toggle] = useDone()
  const [current, setCurrent] = useState('start')

  // The challenges only exist once React renders, after the browser has already tried the #hash jump.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  // Mark the challenge crossing the middle of the viewport in the list on the left.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    document.querySelectorAll('.before, .challenge').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <>
      <header className="bleed cream learn-head">
        <div className="learn-head-inner">
          <h1>Code a sumo bot</h1>
          <p className="lede">Short challenges to work through in pairs, with the SPIKE app open next to this page. Each sensor gets a small program of its own first, then joins the match program.</p>
        </div>
      </header>
      <section className="bleed cream-2" aria-label="Challenges">
        <div className="learn">
          <aside className="learn-aside"><PathList done={done} current={current} /></aside>
          <div className="learn-main">
            <section className="before" id="start" aria-labelledby="start-title">
              <h2 id="start-title">Before you start</h2>
              <ol>{BEFORE.map((s) => <li key={s}>{s}</li>)}</ol>
            </section>
            {CHALLENGES.map((c, i) => {
              const Card = COMPACT_PREVIEW && c.n <= 2 ? CompactChallenge : Challenge
              return <Card key={c.n} c={c} next={CHALLENGES[i + 1]} done={done.has(c.n)} onToggle={toggle} />
            })}
          </div>
        </div>
      </section>
    </>
  )
}
