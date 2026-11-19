import React, { useEffect, useState } from 'react'
import ClickThrough from './ClickThrough.jsx'
import BlockColorMap from './BlockColorMap.jsx'
import { PortCard } from './Wiring.jsx'
import { Ring } from './Rules.jsx'
import { PORTS, PORT_CHECKS, RENAME_HUB, CLEAR, CLEAR_DONT } from './setup.js'
import { LIMITS, START, WIN } from './rules.js'
import { asset } from './asset.js'

// The first 30 minutes of class (start.html), for pairs working on their own before the teacher
// arrives: finish the build, wire it, read the rules, open the app and connect, learn the block
// colors. On purpose there is no code here and no link to the learn path.

export const STATIONS = [
  { id: 'build', nav: 'Build', title: 'Finish building', minutes: 10 },
  { id: 'wire', nav: 'Wire', title: 'Plug in the wires', minutes: 5 },
  { id: 'rules', nav: 'Rules', title: 'Read the rules', minutes: 5 },
  { id: 'connect', nav: 'Connect', title: 'Open the app and connect', minutes: 7 },
  { id: 'colors', nav: 'Colors', title: 'Learn the block colors', minutes: 3 },
]

const BUILD_CHECKS = [
  'Both wheels spin freely, and the robot rolls straight when you push it gently along the table.',
  'The ball at the front touches the table, so the robot sits level.',
  'The hub sits flat on the frame and you can press its big center button.',
  'Two light sensors sit at the front corners, looking down at the table, about 2 inches in front of the wheels.',
  'The ultrasonic sensor (the one with two round eyes) faces straight forward.',
  'The force sensor is on the frame behind the hub.',
  'All three wire clips are on, so there is somewhere to tuck the cables.',
]

const RULES_QUIZ = [
  ['The match starts. When can your robot move?', 'After 3 seconds. Moving sooner breaks the rules.'],
  ['Can your first move be a spin on the spot?', 'No. It has to be an arc at least as wide as the robot, or a drive to the white line and then a spin.'],
  ['Your robot drives itself out of the ring. What happens?', 'You lose, even though nobody pushed you.'],
]

const COLOR_QUIZ = [
  ['Every program starts with a "when program starts" block. Which section is it in?', 'Events, the yellow one.'],
  ['Which section has the blocks that drive both wheels at once?', 'Movement, the pink one.'],
  ['You want the robot to wait 3 seconds. Where is the wait block?', 'Control, the section right under Events.'],
  ['You want to ask "is something closer than 20 inches?" Which section asks questions like that?', 'Sensors, the light blue one.'],
  ['Which three sections will we not need for sumo?', 'Light, Sound and My Blocks.'],
]

// Ticks are a per-browser convenience, so storage failing just means no ticks.
const STORE = 'start-done'
function useDone() {
  const [done, setDone] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(STORE)) ?? []) } catch { return new Set() }
  })
  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify([...done])) } catch { /* private mode */ }
  }, [done])
  const toggle = (id) => setDone((d) => { const next = new Set(d); next.has(id) ? next.delete(id) : next.add(id); return next })
  return [done, toggle]
}

function Quiz({ items }) {
  return (
    <ol className="st-quiz">
      {items.map(([q, a]) => (
        <li key={q}>
          <details>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        </li>
      ))}
    </ol>
  )
}

function Station({ n, s, done, onToggle, children }) {
  const start = STATIONS.slice(0, n - 1).reduce((t, x) => t + x.minutes, 0)
  return (
    <section className={'day-block st-block' + (done ? ' is-done' : '')} id={s.id} aria-labelledby={`${s.id}-title`}>
      <p className="challenge-meta"><span>Station {n} of {STATIONS.length}</span><span>Minute {start} to {start + s.minutes}</span></p>
      <h2 id={`${s.id}-title`}>{s.title}</h2>
      {children}
      <label className="done-toggle st-done">
        <input type="checkbox" checked={done} onChange={() => onToggle(s.id)} />
        <span>We finished this station</span>
      </label>
    </section>
  )
}

export default function Start() {
  const [done, toggle] = useDone()

  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  const box = (id) => ({ done: done.has(id), onToggle: toggle })

  return (
    <>
      <header className="bleed cream learn-head">
        <div className="learn-head-inner">
          <h1>Your first 30 minutes</h1>
          <p className="lede">Work through these five stations with your partner, top to bottom, and tick each one off. Stuck on something? Write it down and move on to the next station. Your teacher will help when they get here.</p>
          <ol className="st-plan" aria-label="Stations">
            {STATIONS.map((s, i) => (
              <li key={s.id} className={done.has(s.id) ? 'is-done' : undefined}>
                <a href={`#${s.id}`}>
                  <span className="st-plan-num">{i + 1}</span>
                  <span className="st-plan-title">{s.title}</span>
                  <span className="st-plan-min">{done.has(s.id) ? 'Done' : `${s.minutes} min`}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </header>

      <section className="bleed cream-2" aria-label="Stations">
        <div className="day">
          <Station n={1} s={STATIONS[0]} {...box('build')}>
            <p className="day-lede">Finish your robot, then check it against the picture and the list. Tick off each thing as you check it.</p>
            <div className="st-build">
              <img src={asset('model/full.webp')} alt="The finished sumo robot, seen from the front corner" loading="lazy" decoding="async" />
              <ul className="st-checks">
                {BUILD_CHECKS.map((c) => (
                  <li key={c}><label><input type="checkbox" />{c}</label></li>
                ))}
              </ul>
            </div>
            <p className="day-note"><strong>Missing a piece?</strong> Write down which one for your teacher and keep going. Do not take pieces from another team's robot.</p>
          </Station>

          <Station n={2} s={STATIONS[1]} {...box('wire')}>
            <p className="day-lede">Six cables, six ports. Each device has its own port, and the code only works if it is in the right one.</p>
            <div className="port-grid">
              {PORTS.map((p) => <PortCard key={p.name} p={p} />)}
            </div>
            <ul className="day-checks">{PORT_CHECKS.map((s) => <li key={s}>{s}</li>)}</ul>
          </Station>

          <Station n={3} s={STATIONS[2]} {...box('rules')}>
            <p className="day-lede">Read these with your partner. Then try the three questions below before you open the answers.</p>
            <h3>The robot</h3>
            <dl className="specs">
              {LIMITS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <div className="rules-start st-rules">
              <div>
                <h3>Starting a match</h3>
                <ol className="rules-steps">{START.map((s) => <li key={s}>{s}</li>)}</ol>
                <h3 className="st-sub">Winning</h3>
                <ul className="rules-steps">{WIN.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
              <div className="ring-pair">
                <Ring move="arc" label="Legal first move: the robot drives an arc wider than itself away from the start" />
                <Ring move="line" label="Legal first move: the robot drives straight to the white edge, then spins" />
              </div>
            </div>
            <h3 className="st-sub">Check yourself</h3>
            <Quiz items={RULES_QUIZ} />
          </Station>

          <Station n={4} s={STATIONS[3]} {...box('connect')}>
            <p className="day-lede">Everything happens in Chrome at spike.legoeducation.com. Click Next under each picture to step through it. Make the project, then connect the hub.</p>
            <div className="ct-pair">
              <ClickThrough id="project" />
              <ClickThrough id="connect" />
            </div>
            <details className="stuck day-alt">
              <summary>No Bluetooth? Use the cable</summary>
              <div className="day-alt-body"><ClickThrough id="usb" /></div>
            </details>
            <h3 className="st-sub">Name your robot and clear old programs</h3>
            <p className="day-note st-note-top">The hubs still hold programs from the last class. Give yours your team's name, then empty it.</p>
            <ol className="clear-steps">
              {[...RENAME_HUB, ...CLEAR].map((s, i) => <li key={s}><span className="clear-num">{i + 1}</span>{s}</li>)}
            </ol>
            <p className="day-note"><strong>{CLEAR_DONT}</strong> Leave the project open: you will build your first program in it later.</p>
          </Station>

          <Station n={5} s={STATIONS[4]} {...box('colors')}>
            <p className="day-lede">Keep the project from Station 4 open. Find each colored dot in it, then read what that section is for.</p>
            <BlockColorMap />
            <h3 className="st-sub">Find it in the app</h3>
            <p className="day-note st-note-top">Click through the sections in your project to answer these, then open the answer to check.</p>
            <Quiz items={COLOR_QUIZ} />
          </Station>

          <section className="day-block st-finish" aria-labelledby="finish-title">
            <h2 id="finish-title">All five done?</h2>
            <p className="day-lede">Leave the app open and the robot connected. While you wait for your teacher:</p>
            <ul className="day-checks">
              <li>Clean the wheels with a lint roller so they grip the ring.</li>
              <li>Give every cable a gentle tug to check it is clicked in.</li>
              <li>Help a team that is still on an earlier station.</li>
            </ul>
          </section>
        </div>
      </section>
    </>
  )
}
