import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import Nav from './Nav.jsx'
import Start, { STATIONS } from './Start.jsx'
import './styles.css'

// No links to the other pages: this one is the whole job for the first half hour.
const LINKS = STATIONS.map((s) => [`#${s.id}`, s.nav])

createRoot(document.getElementById('root')).render(
  <div className="page">
    <a className="skip-link" href="#main">Skip to content</a>
    <Nav links={LINKS} home="#main" />
    <main id="main"><Start /></main>
  </div>,
)
