import React, { useEffect } from 'react'
import ClickThrough from './ClickThrough.jsx'
import { RENAME_HUB, CLEAR, CLEAR_DONT } from './setup.js'

export default function Connect() {
  // Sections render after the browser's own #hash jump, so redo it once they exist.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <header className="bleed cream learn-head">
        <div className="learn-head-inner">
          <h1>Connect to the hub</h1>
          <p className="lede">Everything happens in Chrome at spike.legoeducation.com. Click Next under each picture to step through it.</p>
        </div>
      </header>

      <section className="bleed cream-2" aria-label="Connecting">
        <div className="day">
          <section className="day-block" id="project" aria-labelledby="project-title">
            <h2 id="project-title">Open the app and connect</h2>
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

          <section className="day-block" id="download" aria-labelledby="download-title">
            <h2 id="download-title">Run without the cable</h2>
            <p className="day-lede">For a match, the program has to live on the hub so the robot keeps going on its own.</p>
            <div className="challenge-walk"><ClickThrough id="download" /></div>
            <a className="next-link" href="learn.html">Next: start coding</a>
          </section>
        </div>
      </section>
    </>
  )
}
