import React from 'react'

// Sticky top bar shared by the binder and the learn page. `links` are [href, label] pairs;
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
