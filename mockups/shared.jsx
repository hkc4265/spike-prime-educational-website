import React, { useEffect, useId, useState } from 'react'
import { LINK_KINDS, CHALLENGES, search } from './topics.js'

// ?open=<topic key>&depth=1|2 opens a topic on load, for screenshots and for linking to one state.
const QS = new URLSearchParams(window.location.search)
export const START_OPEN = QS.get('open')
const START_DEPTH = Number(QS.get('depth') || 0)

// In dev the mockups live in /mockups/, so renders and site links are prefixed with the base
// ('/'). The Artifact build (build-artifacts.mjs) has no site to link to: site links become '#'
// and SiteLinkNote explains them on click.
const ARTIFACT = import.meta.env.VITE_ARTIFACT === '1'
const SITE_PAGE = /^(index|learn|rules)\.html/
export const url = (h) => {
  if (h.startsWith('#') || h.startsWith('/')) return h
  if (ARTIFACT && SITE_PAGE.test(h)) return '#'
  return import.meta.env.BASE_URL + h
}
const LAYOUT_URL = { a: import.meta.env.VITE_URL_A, b: import.meta.env.VITE_URL_B, c: import.meta.env.VITE_URL_C }
const layoutHref = (k) => (ARTIFACT ? LAYOUT_URL[k] || '#main' : `/mockups/hub-${k}.html`)

// Progress is counted along the learn route: challenges ticked on the learn page (its own
// 'learn-done' store), shown in a bar at the top of every page. Per-browser only, so storage
// failing just means an empty bar.
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) ?? [] } catch { return [] } }
export function useProgress() {
  const [done] = useState(() => new Set(read('learn-done').filter((n) => n >= 1)))
  const next = CHALLENGES.find((c) => !done.has(c.n))
  return { done, next, count: done.size, total: CHALLENGES.length }
}

export function HubNav({ layout }) {
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a className="nav-brand" href={ARTIFACT ? '#main' : layoutHref(layout)}>
          <span className="nav-mark">SPIKE</span>
          <span className="nav-sub">Sumo Bot Binder</span>
        </a>
        <div className="nav-links">
          <a href={url('index.html')}>Robot</a>
          <a href={url('learn.html')}>Learn</a>
          <a href={url('rules.html')}>Rules</a>
        </div>
      </div>
      <Progress />
    </nav>
  )
}

// Slim bar across the top, inside the sticky nav so it is always in view.
function Progress() {
  const { count, total, next } = useProgressContext()
  return (
    <a className="progress" href={url(next ? `learn.html#challenge-${next.n}` : 'learn.html')}
      role="progressbar" aria-label="Learn path progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count}>
      <span className="progress-fill" style={{ transform: `scaleX(${count / total})` }} />
      <span className="progress-label">Learn path {count} of {total}{next ? `. Next: ${next.title}` : '. Done'}</span>
    </a>
  )
}

// The bar and the pages read the same state.
const Ctx = React.createContext(null)
export const ProgressProvider = ({ children }) => <Ctx.Provider value={useProgress()}>{children}</Ctx.Provider>
export const useProgressContext = () => React.useContext(Ctx)

// Build piece -> sensor -> code -> challenge -> match, read as one chain.
export function Chain({ topic }) {
  return (
    <ol className="chain">
      {LINK_KINDS.map(([k, label]) => (
        <li key={k}>
          <span className="chain-kind">{label}</span>
          <a href={url(topic.links[k][0])}>{topic.links[k][1]}</a>
        </li>
      ))}
    </ol>
  )
}

// Surface always shows; deeper and expert open one at a time, each a lighter shade than the last.
export function Tiers({ topic, open = START_DEPTH }) {
  const [depth, setDepth] = useState(open)
  useEffect(() => setDepth(open), [topic.key, open])
  return (
    <div className="tiers">
      <div className="tier tier-1">
        <p>{topic.surface}</p>
        {depth < 1 && <button type="button" className="tier-more" onClick={() => setDepth(1)}>Go deeper</button>}
      </div>
      {depth >= 1 && (
        <div className="tier tier-2">
          <p>{topic.deeper.text}</p>
          <dl className="tier-facts">
            {topic.deeper.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {depth < 2 && <button type="button" className="tier-more" onClick={() => setDepth(2)}>Expert</button>}
        </div>
      )}
      {depth >= 2 && (
        <div className="tier tier-3">
          <p>{topic.expert.text}</p>
        </div>
      )}
    </div>
  )
}

export const Level = ({ level }) => <span className={'level' + (level === 'Advanced' ? ' is-advanced' : '')}>{level}</span>

// Label above the input, results below. Topic results call onTopic instead of leaving the page.
export function SearchBox({ label, placeholder, intent, onTopic, big, value, onChange }) {
  const id = useId()
  const [own, setOwn] = useState('')
  const q = value ?? own
  const set = onChange ?? setOwn
  const results = search(q, intent)
  return (
    <div className={'search' + (big ? ' is-big' : '')}>
      <label htmlFor={id} className="search-label">{label}</label>
      <input id={id} type="search" value={q} placeholder={placeholder} autoComplete="off" onChange={(e) => set(e.target.value)} />
      {q.trim().length > 1 && (
        <ul className="search-results" aria-live="polite">
          {results.length === 0 && <li className="search-empty">Nothing matches "{q}". Try one word, like "edge" or "turn".</li>}
          {results.map((r) => (
            <li key={r.kind + r.title}>
              <a
                href={url(r.href)}
                onClick={r.topic && onTopic ? (e) => { e.preventDefault(); onTopic(r.topic); set('') } : undefined}
              >
                <span className="search-kind">{r.kind}</span>
                <span className="search-title">{r.title}</span>
                <span className="search-text">{r.text}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// Flip between the three layouts (dev pages, or the three published Artifacts).
export function Switcher({ layout }) {
  return (
    <nav className="switcher" aria-label="Mockup layouts">
      <span>{ARTIFACT ? 'MVP' : 'Mockup'}</span>
      {[['a', 'Robot map'], ['b', 'Ask first'], ['c', 'Index']].map(([k, name]) => (
        <a key={k} href={k === layout ? '#main' : layoutHref(k)} aria-current={k === layout ? 'page' : undefined}>{k.toUpperCase()} {name}</a>
      ))}
    </nav>
  )
}

export function mount(layout, Page) {
  return (
    <ProgressProvider>
      <a className="skip-link" href="#main">Skip to content</a>
      <HubNav layout={layout} />
      <main id="main"><Page /></main>
      <Switcher layout={layout} />
      {ARTIFACT && <SiteLinkNote />}
    </ProgressProvider>
  )
}

// Artifact build only: links into the binder have nowhere to go, so say where they would lead.
function SiteLinkNote() {
  const [msg, setMsg] = useState('')
  useEffect(() => {
    let timer = 0
    const onClick = (e) => {
      const a = e.target.closest?.('a[href="#"]')
      if (!a) return
      e.preventDefault()
      setMsg(`On the full site, this opens ${a.textContent.trim()}.`)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setMsg(''), 3200)
    }
    document.addEventListener('click', onClick)
    return () => { document.removeEventListener('click', onClick); window.clearTimeout(timer) }
  }, [])
  return <p className="site-note" role="status" hidden={!msg}>{msg}</p>
}
