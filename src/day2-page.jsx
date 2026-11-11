import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import Nav, { BINDER_LINKS, PAGE_LINKS } from './Nav.jsx'
import Day2 from './Day2.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <div className="page">
    <a className="skip-link" href="#main">Skip to content</a>
    <Nav links={[...BINDER_LINKS, ...PAGE_LINKS]} current="day2.html" />
    <main id="main"><Day2 /></main>
  </div>,
)
