import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import Hero from './Hero.jsx'
import Subsystems from './Subsystems.jsx'
import './styles.css'

const NAV = [
  ['hero', 'Robot'],
  ['subsystems', 'Subsystems'],
  ['program', 'Code'],
]

function App() {
  const [current, setCurrent] = useState('hero')

  // The sections only exist once React renders, after the browser has already tried the #hash jump.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  // Mark the nav link for the section crossing the middle of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    NAV.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])

  return (
    <div className="page">
      <a className="skip-link" href="#main">Skip to content</a>
      <nav className="nav">
        <div className="nav-inner">
          <a className="nav-brand" href="#hero">
            <span className="nav-mark">SPIKE</span>
            <span className="nav-sub">Sumo Bot Binder</span>
          </a>
          <div className="nav-links">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined}>{label}</a>
            ))}
          </div>
        </div>
      </nav>
      <main id="main">
        <Hero />
        <Subsystems />
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
