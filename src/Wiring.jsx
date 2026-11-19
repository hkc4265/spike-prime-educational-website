import React from 'react'
import { PORTS, PORT_CHECKS } from './setup.js'
import { asset } from './asset.js'

export function PortCard({ p }) {
  return (
    <article className="port-card">
      <img src={asset(p.image)} alt={`The robot with the ${p.name.toLowerCase()} highlighted`} loading="lazy" decoding="async" />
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

export default function Wiring() {
  return (
    <>
      <header className="bleed cream learn-head">
        <div className="learn-head-inner">
          <h1>Plug in the wires</h1>
          <p className="lede">Six cables, six ports. Each device has one port, and the code only works if it is in the right one.</p>
        </div>
      </header>
      <section className="bleed cream-2" aria-label="Ports">
        <div className="day">
          <section className="day-block" aria-label="Which cable goes where">
            <div className="port-grid">
              {PORTS.map((p) => <PortCard key={p.name} p={p} />)}
            </div>
            <ul className="day-checks">{PORT_CHECKS.map((s) => <li key={s}>{s}</li>)}</ul>
            <a className="next-link" href="connect.html">Next: connect to the hub</a>
          </section>
        </div>
      </section>
    </>
  )
}
