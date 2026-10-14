import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import Nav from './Nav.jsx'
import Learn from './Learn.jsx'
import './styles.css'

const LINKS = [
  ['index.html#hero', 'Robot'],
  ['index.html#subsystems', 'Subsystems'],
  ['index.html#program', 'Code'],
  ['learn.html', 'Learn'],
]

createRoot(document.getElementById('root')).render(
  <div className="page">
    <a className="skip-link" href="#main">Skip to content</a>
    <Nav links={LINKS} current="learn.html" />
    <main id="main"><Learn /></main>
  </div>,
)
