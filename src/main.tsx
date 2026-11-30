import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, useLocation } from 'react-router-dom'
import MashlomA11y from '@mashlom.me/a11y'
import App from './App.tsx'
import './index.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

/**
 * The accessibility statement: a PDF, linked from inside the accessibility menu, opened in a new tab.
 * Put its address here once it is published (e.g. '/accessibility-statement.pdf' for a file in public/).
 * While it is empty the menu shows no statement link, as before.
 */
const ACCESSIBILITY_STATEMENT_URL = ''

// The accessibility button (mashlom's own widget). It changes nothing on the page until a visitor turns a feature on.
// Its language follows the site's (App.tsx); Russian, which it has no texts for, shows its English texts.
MashlomA11y.init(ACCESSIBILITY_STATEMENT_URL ? { statementUrl: ACCESSIBILITY_STATEMENT_URL, statementTarget: '_blank' } : {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter future={{ v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <App />
    </HashRouter>
  </StrictMode>,
)
