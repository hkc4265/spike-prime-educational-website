import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import Hero from './Hero.jsx'
import Subsystems from './Subsystems.jsx'
import './styles.css'

function App() {
  // The sections only exist once React renders, after the browser has already tried the #hash jump.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <div className="page">
      <nav className="nav">
        <div className="nav-inner">
          <a className="nav-brand" href="#hero">
            <span className="nav-mark">SPIKE</span>
            <span className="nav-sub">Sumo Bot Binder</span>
          </a>
          <div className="nav-links">
            <a href="#hero">Robot</a>
            <a href="#subsystems">Subsystems</a>
            <a href="#program">Code</a>
          </div>
        </div>
      </nav>
      <Hero />
      <Subsystems />
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
