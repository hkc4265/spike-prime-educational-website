import React from 'react'

// The binder's sections as seen from another page, and the separate pages. The binder itself
// links its sections by #hash so it can mark the one being read.
export const BINDER_LINKS = [
  ['index.html#hero', 'Robot'],
  ['index.html#subsystems', 'Subsystems'],
  ['index.html#program', 'Code'],
]
export const PAGE_LINKS = [
  ['rules.html', 'Rules'],
  ['learn.html', 'Learn'],
  ['wiring.html', 'Wiring'],
  ['connect.html', 'Connect'],
]

// Sticky top bar shared by every page. `links` are [href, label] pairs;
// the one whose href equals `current` is underlined. `home` is where the brand links.
export default function Nav({ links, current, home = 'index.html' }) {
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a className="nav-brand" href={home}>
          <span className="nav-mark">SPIKE</span>
          <span className="nav-sub">Sumo Bot Binder</span>
        </a>
        <div className="nav-links">
          {links.map(([href, label]) => (
            <a key={href} href={href} aria-current={current === href ? 'true' : undefined}>{label}</a>
          ))}
        </div>
      </div>
    </nav>
  )
}
