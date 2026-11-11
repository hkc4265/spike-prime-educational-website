import React, { useEffect } from 'react'
import { CHALLENGES } from './challenges.js'
import { WIN } from './rules.js'
import { Ring } from './Rules.jsx'
import ClickThrough from './ClickThrough.jsx'
import { AGENDA, PORTS, PORT_CHECKS, RENAME_HUB, CLEAR, CLEAR_DONT, MATCH_STEPS, PREP, PACING } from './day2.js'

const byNumber = Object.fromEntries(CHALLENGES.map((c) => [c.n, c]))
const TODAY = CHALLENGES.filter((c) => c.day === 2)
const challengeHref = (n) => `learn.html#challenge-${n}`

// "0:45" style clock times from the start of class, for the agenda and the run sheet.
const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const AGENDA_TIMED = AGENDA.reduce((rows, a) => {
  const start = rows.length ? rows[rows.length - 1].start + rows[rows.length - 1].min : 0
  return [...rows, { ...a, start }]
}, [])
const agendaHref = (a) => (a.ch ? challengeHref(a.ch) : a.id ? `#${a.id}` : undefined)

// The day as one bar: each block is as wide as it is long, so the room can see where the time goes.
function Agenda() {
  return (
    <ol className="agenda" aria-label="Today, 2 hours">
      {AGENDA_TIMED.map((a) => {
        const href = agendaHref(a)
        const body = (
          <>
            <span className="agenda-time">{clock(a.start)}</span>
            <span className="agenda-label">{a.ch ? `${a.ch}. ` : ''}{a.label}</span>
            <span className="agenda-min">{a.min} min</span>
          </>
        )
        return (
          <li key={a.start} style={{ flexGrow: a.min }} className={(a.brk ? 'is-break' : '') + (a.ch ? ' is-code' : '')}>
            {href ? <a href={href}>{body}</a> : <span className="agenda-cell">{body}</span>}
          </li>
        )
      })}
    </ol>
  )
}

function PortCard({ p }) {
  return (
    <article className="port-card">
      <img src={p.image} alt={`The robot with the ${p.name.toLowerCase()} highlighted`} loading="lazy" decoding="async" />
      <div className="port-card-body">
        <h3>{p.name}</h3>
        <dl className="port-list">
          {p.ports.map(([letter, what]) => (
            <div key={letter}><dt>{letter}</dt><dd>{what}</dd></div>
          ))}
        </dl>
        <p>{p.note}</p>
      </div>
    </article>
  )
}

export default function Day2() {
  // Sections render after the browser's own #hash jump, so redo it once they exist.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <header className="bleed cream learn-head">
        <div className="learn-head-inner day-head">
          <h1>Day 2: wire it, code it, sumo</h1>
          <p className="lede">Your robot is built. Today you plug it in, teach it to drive, search and charge, then put it in the ring.</p>
          <Agenda />
        </div>
      </header>

      <section className="bleed cream-2" aria-label="Day 2">
        <div className="day">
          <section className="day-block" id="ports" aria-labelledby="ports-title">
            <h2 id="ports-title">Plug in the wires</h2>
            <p className="day-lede">Six cables, six ports. Each device has one port, and the code only works if it is in the right one.</p>
            <div className="port-grid">
              {PORTS.map((p) => <PortCard key={p.name} p={p} />)}
            </div>
            <ul className="day-checks">{PORT_CHECKS.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>

          <section className="day-block" id="connect" aria-labelledby="connect-title">
            <h2 id="connect-title">Open the app and connect</h2>
            <p className="day-lede">Everything happens in Chrome at spike.legoeducation.com. Click Next under each picture to step through it.</p>
            <div className="ct-pair">
              <ClickThrough id="project" />
              <ClickThrough id="connect" />
            </div>
            <details className="stuck day-alt">
              <summary>No Bluetooth? Use the cable</summary>
              <div className="day-alt-body"><ClickThrough id="usb" /></div>
            </details>
          </section>

          <section className="day-block" id="hub" aria-labelledby="hub-title">
            <h2 id="hub-title">Name your robot and clear old programs</h2>
            <p className="day-lede">The hubs still hold programs from the last class. Give yours your team's name, then empty it so the only code on it is your own.</p>
            <ol className="clear-steps">
              {[...RENAME_HUB, ...CLEAR].map((s, i) => <li key={s}><span className="clear-num">{i + 1}</span>{s}</li>)}
            </ol>
            <p className="day-note"><strong>{CLEAR_DONT}</strong></p>
          </section>

          <section className="day-block" id="code" aria-labelledby="code-title">
            <h2 id="code-title">Code it: Challenges 1 to {TODAY.length}</h2>
            <p className="day-lede">Each challenge is a small program. Open it on the Learn page, build it, test it, then tick "It works".</p>
            <ol className="today">
              {TODAY.map((c) => (
                <li key={c.n}>
                  <a href={challengeHref(c.n)}>
                    <span className="today-num">{c.n}</span>
                    <span className="today-text">
                      <span className="today-title">{c.title}</span>
                      <span className="today-why">{c.goal}</span>
                    </span>
                    <span className="today-min">{c.minutes} min</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>

          <section className="day-block" id="matches" aria-labelledby="matches-title">
            <h2 id="matches-title">Matches</h2>
            <div className="day-match">
              <div>
                <ol className="day-steps is-big">{MATCH_STEPS.map((s) => <li key={s}>{s}</li>)}</ol>
                <p className="day-note">{WIN[1]} All the rules are on the <a href="rules.html">Rules page</a>.</p>
              </div>
              <ClickThrough id="download" />
            </div>
            <div className="ring-pair day-rings">
              <Ring move="arc" label="Legal first move: the robot arcs off the start line, wider than itself" />
              <Ring move="line" label="Legal first move: the robot drives to the white line, then spins" />
            </div>
          </section>

          <details className="teacher">
            <summary>For the teacher: prep, run sheet and pacing</summary>
            <div className="teacher-body">
              <section>
                <h3>Before class</h3>
                <ul>{PREP.map((s) => <li key={s}>{s}</li>)}</ul>
              </section>
              <section>
                <h3>Run sheet</h3>
                <table className="run-sheet">
                  <thead><tr><th scope="col">Start</th><th scope="col">Block</th><th scope="col">Min</th></tr></thead>
                  <tbody>
                    {AGENDA_TIMED.map((a) => (
                      <tr key={a.start}>
                        <td>{clock(a.start)}</td>
                        <td>{a.ch ? `Challenge ${a.ch}: ${byNumber[a.ch].title}` : a.label}</td>
                        <td>{a.min}</td>
                      </tr>
                    ))}
                    <tr><td>{clock(120)}</td><td>End</td><td></td></tr>
                  </tbody>
                </table>
              </section>
              <section>
                <h3>If it goes off plan</h3>
                <dl className="pacing">
                  {PACING.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
                </dl>
              </section>
            </div>
          </details>
        </div>
      </section>
    </>
  )
}
