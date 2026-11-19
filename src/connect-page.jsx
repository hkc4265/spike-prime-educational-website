import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import Nav, { BINDER_LINKS, PAGE_LINKS } from './Nav.jsx'
import Connect from './Connect.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <div className="page">
    <a className="skip-link" href="#main">Skip to content</a>
    <Nav links={[...BINDER_LINKS, ...PAGE_LINKS]} current="connect.html" />
    <main id="main"><Connect /></main>
  </div>,
)
