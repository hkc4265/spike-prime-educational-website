// Layout C, index: a binder index where every row is a topic and every column is one of the
// things it connects (build piece, sensor, code, challenge, match). Routes run down the side.
import React, { Fragment, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import '../src/styles.css'
import './hub.css'
import { CHECKLIST } from '../src/rules.js'
import { TOPICS, LINK_KINDS, CHALLENGES, search } from './topics.js'
import { mount, url, Tiers, Chain, Level, useProgressContext, START_OPEN } from './shared.jsx'

const matches = (t, words) => words.every((w) => [t.title, t.surface, t.deeper.text, t.expert.text, ...Object.values(t.links).map((l) => l[1])].join(' ').toLowerCase().includes(w))

function Page() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(START_OPEN)
  const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1)
  const rows = words.length ? TOPICS.filter((t) => matches(t, words)) : TOPICS
  // challenges and fixes that match go under the index, since they are not rows
  const also = words.length ? search(q).filter((r) => !r.topic) : []
  const toggle = (key) => setOpen((o) => (o === key ? null : key))

  return (
    <div className="c-wrap">
      <Aside />
      <div className="c-main">
        <header className="c-head">
          <div>
            <h1 className="hub-h1">Sumo bot index</h1>
            <p className="lede">Every topic, and where to find its build piece, sensor, code and challenge. Open a row to read it.</p>
          </div>
          <div className="search">
            <label htmlFor="c-filter" className="search-label">Filter the index, or search for a problem</label>
            <input id="c-filter" type="search" value={q} placeholder="port E, white line, it reacts late..." autoComplete="off" onChange={(e) => setQ(e.target.value)} />
          </div>
        </header>

        <table className="c-table">
          <thead>
            <tr>
              <th scope="col">Topic</th>
              {LINK_KINDS.map(([k, l]) => <th key={k} scope="col" className={`c-col-${k}`}>{l}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr className="c-empty"><td colSpan={6}>No topic matches "{q}". Problems and challenges that match are listed below.</td></tr>}
            {rows.map((t) => (
              <Fragment key={t.key}>
                <tr className={'c-row' + (open === t.key ? ' is-open' : '')}>
                  <th scope="row">
                    <button type="button" className="c-topic" aria-expanded={open === t.key} onClick={() => toggle(t.key)}>
                      <img src={url(t.image)} alt="" />
                      <span className="c-topic-name">{t.title}<Level level={t.level} /></span>
                    </button>
                  </th>
                  {LINK_KINDS.map(([k]) => <td key={k} className={`c-col-${k}`}><a href={url(t.links[k][0])}>{t.links[k][1]}</a></td>)}
                </tr>
                {open === t.key && (
                  <tr className="c-detail">
                    <td colSpan={6}>
                      <div className="c-detail-inner">
                        <img src={url(t.image)} alt={t.title} />
                        <Tiers topic={t} />
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>

        {/* phones: the table becomes one card per topic */}
        <div className="c-mobile">
          {rows.map((t) => (
            <article key={t.key} className="c-card">
              <button type="button" className="c-topic" aria-expanded={open === t.key} onClick={() => toggle(t.key)}>
                <img src={url(t.image)} alt="" />
                <span className="c-topic-name">{t.title}<Level level={t.level} /></span>
              </button>
              {open === t.key && <><Tiers topic={t} /><Chain topic={t} /></>}
            </article>
          ))}
        </div>

        {also.length > 0 && (
          <section className="c-also" aria-labelledby="c-also-title">
            <h2 id="c-also-title">Problems and challenges</h2>
            <ul>
              {also.map((r) => (
                <li key={r.kind + r.title}>
                  <a href={url(r.href)}>
                    <span className="search-kind">{r.kind}</span>
                    <span className="search-title" style={{ display: 'block' }}>{r.title}</span>
                    <span className="search-text">{r.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}

function Aside() {
  const { done } = useProgressContext()
  // match-day ticks are a mockup convenience and are not saved
  const [ticked, setTicked] = useState(() => new Set())
  const tick = (s) => setTicked((t) => { const n = new Set(t); n.has(s) ? n.delete(s) : n.add(s); return n })
  return (
    <aside className="c-aside" aria-label="Routes">
      <nav aria-labelledby="c-learn-title">
        <h2 id="c-learn-title">Learn path</h2>
        <ol>
          {CHALLENGES.map((c) => (
            <li key={c.n} className={done.has(c.n) ? 'is-done' : ''}>
              <a href={url(`learn.html#challenge-${c.n}`)}><span className="r-num">{c.n}</span>{c.title}</a>
            </li>
          ))}
        </ol>
      </nav>
      <div>
        <h2>Before every match</h2>
        <ul>
          {CHECKLIST.map((s) => (
            <li key={s}><label><input type="checkbox" checked={ticked.has(s)} onChange={() => tick(s)} />{s}</label></li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

createRoot(document.getElementById('root')).render(mount('c', Page))
