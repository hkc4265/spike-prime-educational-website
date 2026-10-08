import React from 'react'
import { createRoot } from 'react-dom/client'
import Hero from './Hero.jsx'
import './styles.css'

function App() {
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
          </div>
        </div>
      </nav>
      <Hero />
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
