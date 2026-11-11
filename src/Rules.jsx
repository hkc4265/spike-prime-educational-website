import React from 'react'
import { CHECKLIST, LIMITS, PHASES, START, TOURNAMENT, WIN } from './rules.js'

// Top-down ring with the two robots back to back; `move` draws one legal first move for the
// teal robot. Drawn to scale only loosely: the arc is wider than the robot, as the rule asks.
export function Ring({ move, label }) {
  return (
    <figure className="ring">
      <svg viewBox="0 0 240 240" role="img" aria-label={label}>
        <defs>
          <marker id={`head-${move}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className="ring-head" />
          </marker>
        </defs>
        <circle cx="120" cy="120" r="104" className="ring-edge" />
        <circle cx="120" cy="120" r="97" className="ring-mat" />
        <rect x="104" y="90" width="32" height="26" rx="4" className="ring-bot is-ours" />
        <rect x="104" y="124" width="32" height="26" rx="4" className="ring-bot" />
        <path d="M112 90L120 82L128 90" className="ring-front" />
        <path d="M112 150L120 158L128 150" className="ring-front is-theirs" />
        {move === 'arc'
          ? <path d="M120 80C120 54 142 44 166 50" className="ring-path" markerEnd={`url(#head-${move})`} />
          : <>
              {/* the robot again, ghosted, nose on the white line, with a spin arrow beside it */}
              <rect x="106" y="32" width="28" height="22" rx="4" className="ring-ghost" />
              <path d="M113 32L120 26L127 32" className="ring-front" />
              <path d="M120 80L120 62" className="ring-path" markerEnd={`url(#head-${move})`} />
              <path d="M141 30A15 15 0 0 1 141 60" className="ring-path" markerEnd={`url(#head-${move})`} />
            </>}
      </svg>
      <figcaption>{move === 'arc' ? 'An arc wider than the robot' : 'To the white line, then spin'}</figcaption>
    </figure>
  )
}

export default function Rules() {
  return (
    <>
      <header className="bleed cream learn-head">
        <div className="learn-head-inner">
          <h1>Rules and match play</h1>
          <p className="lede">What a legal sumo robot is, how a match starts and is won, and what our robot does from the first second to the last.</p>
        </div>
      </header>

      <section className="bleed cream-2" aria-label="Rules">
        <div className="rules">
          <section className="rules-block" aria-labelledby="robot-title">
            <h2 id="robot-title">The robot</h2>
            <dl className="specs">
              {LIMITS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </section>

          <section className="rules-block rules-start" aria-labelledby="start-title">
            <div>
              <h2 id="start-title">Starting a match</h2>
              <ol className="rules-steps">{START.map((s) => <li key={s}>{s}</li>)}</ol>
            </div>
            <div className="ring-pair">
              <Ring move="arc" label="Legal first move: the robot drives an arc wider than itself away from the start" />
              <Ring move="line" label="Legal first move: the robot drives straight to the white edge, then spins" />
            </div>
          </section>

          <section className="rules-block" aria-labelledby="win-title">
            <h2 id="win-title">Winning</h2>
            {WIN.map((s) => <p key={s} className="lede">{s}</p>)}
          </section>

          <section className="rules-block" aria-labelledby="match-title">
            <h2 id="match-title">How a match plays out</h2>
            <p className="lede">Our robot moves through four behaviors. Each one is a subsystem in the binder and a challenge in the learn path.</p>
            <ol className="phases">
              {PHASES.map((p) => (
                <li key={p.name} className="phase">
                  <p className="phase-when">{p.when}</p>
                  <h3>{p.name}</h3>
                  <p>{p.does}</p>
                  <p className="phase-sensor">{p.sensor}</p>
                  <p className="phase-tip"><strong>Tip.</strong> {p.tip}</p>
                  <p className="phase-links">
                    <a href={`index.html#${p.binder[0]}`}>{p.binder[1]}</a>
                    <a href={`learn.html#challenge-${p.challenge[0]}`}>{p.challenge[1]}</a>
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section className="rules-block rules-tournament" aria-labelledby="tournament-title">
            <div>
              <h2 id="tournament-title">Tournaments</h2>
              {TOURNAMENT.map((s) => <p key={s}>{s}</p>)}
            </div>
            <div className="checklist">
              <h3>Before every match</h3>
              <ul>{CHECKLIST.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </section>

          <p className="rules-note">
            Ring size, match length and how many rounds make a match are set by each event, so check the rules for yours.
            These rules combine the Secret City Wildbots (FRC 4265) sumo class and the simplified rules on <a href="https://atomiceagles.com" target="_blank" rel="noreferrer">AtomicEagles.com</a>.
          </p>
        </div>
      </section>
    </>
  )
}
