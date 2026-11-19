import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import Nav, { BINDER_LINKS, PAGE_LINKS } from './Nav.jsx'
import Wiring from './Wiring.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <div className="page">
    <a className="skip-link" href="#main">Skip to content</a>
    <Nav links={[...BINDER_LINKS, ...PAGE_LINKS]} current="wiring.html" />
    <main id="main"><Wiring /></main>
  </div>,
)
