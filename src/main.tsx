import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, useLocation } from 'react-router-dom'
import MashlomA11y from '@mashlom.me/a11y'
import App from './App.tsx'
import { keepFocusAboveFloats } from './lib/focusAboveFloats'
import './index.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

/**
 * The accessibility statement: a PDF on Google Drive, linked from inside the accessibility menu, opened in a new tab.
 * While it is empty the menu shows no statement link.
 * A Drive address does not end in .pdf, so the widget does not add "(PDF)" by itself: App.tsx gives the link's label.
 */
const ACCESSIBILITY_STATEMENT_URL = 'https://drive.google.com/file/d/1uuzLbb-X_RSzYrDx5A7Pv0CROdQtoc0y/view?usp=sharing'

// The accessibility button (mashlom's own widget). It changes nothing on the page until a visitor turns a feature on.
// Its language follows the site's (App.tsx); Russian, which it has no texts for, shows its English texts.
MashlomA11y.init(ACCESSIBILITY_STATEMENT_URL ? { statementUrl: ACCESSIBILITY_STATEMENT_URL, statementTarget: '_blank' } : {})

// The menu's dark and light contrast paint every box themselves, but keep pictures drawn in CSS, line icons' own
// colours and no edge where a shadow was: <html data-a11y-contrast> lets index.css and the screens finish them
const markContrast = ({ contrast }: { contrast: string }) => {
  if (contrast === 'dark' || contrast === 'light') document.documentElement.dataset.a11yContrast = contrast
  else delete document.documentElement.dataset.a11yContrast
}
markContrast(MashlomA11y.getState())
MashlomA11y.on('change', markContrast)

// that button and «קשה לנו כרגע» float over the bottom corners: the keyboard's focus is kept above them
keepFocusAboveFloats()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter future={{ v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <App />
    </HashRouter>
  </StrictMode>,
)
