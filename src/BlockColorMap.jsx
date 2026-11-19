import React from 'react'
import palette from './palette.json'
import { asset } from './asset.js'

// What each block color is for, pointed at the real category strip from the SPIKE app (captured
// by scripts/capture-palette.cjs into public/app/palette.png, with each dot's height in
// src/palette.json). `off` marks the sections sumo never uses.
const WHAT = {
  MOTORS: ['Motors', 'One motor at a time. We drive with Movement blocks instead.'],
  MOVEMENT: ['Movement', 'Both wheels together: drive, turn, set speed.'],
  LIGHT: ['Light', 'The hub\'s lights and screen.', true],
  SOUND: ['Sound', 'Beeps and music.', true],
  EVENTS: ['Events', 'Start things: when program starts, broadcast a message.'],
  CONTROL: ['Control', 'Wait, repeat, forever, and if blocks that make choices.'],
  SENSORS: ['Sensors', 'Questions about the world: is something close? is it white?'],
  OPERATORS: ['Operators', 'Combine answers, like this or that.'],
  VARIABLES: ['Variables', 'Named boxes that hold a value.'],
  'MY BLOCKS': ['My Blocks', 'Blocks you make yourself.', true],
}

export default function BlockColorMap() {
  return (
    <aside className="bcm" aria-labelledby="bcm-title">
      <h3 id="bcm-title">What the colors mean</h3>
      <p className="bcm-intro">Every block's color tells you which section of the block list it lives in. In the app, the sections run down the left edge: click a colored dot to jump to it.</p>
      <div className="bcm-map" style={{ height: palette.height }}>
        <img src={asset('app/palette.png')} alt="The SPIKE app's list of block sections, as it appears down the left edge of a project" width={palette.width} height={palette.height} />
        <ul>
          {palette.categories.map((c) => {
            const [name, what, off] = WHAT[c.name]
            return (
              <li key={c.name} className={off ? 'is-off' : undefined} style={{ top: `${c.dot}%` }}>
                <span className="bcm-line" aria-hidden="true" />
                <span className="bcm-text"><strong>{name}</strong> {what}{off && <em> Not needed for sumo.</em>}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </aside>
  )
}
