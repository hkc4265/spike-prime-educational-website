// The one-file offline build (offline.html, packed by scripts/build-offline.mjs): the four class
// pages in one document, for schools whose web filter blocks the hosted site. Links written for
// the website ("learn.html#challenge-3") are caught here and switch pages instead; the robot
// binder (index.html) is not packed in, so its links open the website in a new tab.
import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/archivo/wdth-italic.css'
import '@fontsource-variable/jetbrains-mono'
import Nav from './Nav.jsx'
import Wiring from './Wiring.jsx'
import Connect from './Connect.jsx'
import Learn from './Learn.jsx'
import Rules from './Rules.jsx'
import './styles.css'

const ONLINE = 'https://spike-sumo-binder.netlify.app/'
const PAGES = { wiring: Wiring, connect: Connect, learn: Learn, rules: Rules }
const LINKS = [['wiring.html', 'Wiring'], ['connect.html', 'Connect'], ['learn.html', 'Learn'], ['rules.html', 'Rules']]
const STORE = 'offline-page'

function initialPage() {
  try { const p = sessionStorage.getItem(STORE); if (PAGES[p]) return p } catch { /* storage blocked */ }
  return 'wiring'
}

function App() {
  const [page, setPage] = useState(initialPage)

  useEffect(() => {
    try { sessionStorage.setItem(STORE, page) } catch { /* storage blocked */ }
  }, [page])

  // One listener for every link on every page.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href]')
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const m = a.getAttribute('href').match(/^([a-z0-9-]+)\.html(?:#(.*))?$/i)
      if (!m) return
      e.preventDefault()
      const [, name, anchor] = m
      if (!PAGES[name]) { window.open(ONLINE + a.getAttribute('href'), '_blank', 'noopener'); return }
      // set the #anchor before the page mounts: the pages read it on mount to jump there
      history.replaceState(null, '', anchor ? `#${anchor}` : location.pathname + location.search)
      if (name === page) {
        if (anchor) document.getElementById(anchor)?.scrollIntoView()
        else window.scrollTo(0, 0)
      } else {
        setPage(name)
        if (!anchor) window.scrollTo(0, 0)
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [page])

  const Page = PAGES[page]
  return (
    <div className="page">
      <a className="skip-link" href="#main">Skip to content</a>
      <Nav links={LINKS} current={`${page}.html`} home="wiring.html" />
      <main id="main"><Page key={page} /></main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
