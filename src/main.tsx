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

// The accessibility button (mashlom's own widget). It changes nothing on the page until a visitor turns a feature on.
MashlomA11y.init()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter future={{ v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <App />
    </HashRouter>
  </StrictMode>,
)
