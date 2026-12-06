import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useDocumentTitle } from './lib/pageTitle'
import { focusMain } from './lib/focusMain'
import MashlomA11y from '@mashlom.me/a11y'
import { useI18n } from './hooks/useI18n'
import { KeysOverlay } from './components/KeysOverlay'
import { CornerHardNow } from './concepts/quest/components/HardNowButton'
import { ConceptBase, useHistoryTrail } from './concepts/nav'
import StoryConcept from './concepts/story/StoryConcept'
import TalkConcept from './concepts/talk/TalkConcept'
import QuestConcept from './concepts/quest/QuestConcept'
import BookConcept from './concepts/book/BookConcept'
import { CareCardPage } from './standalone/CareCardPage'
import { CareCardViewPage } from './standalone/CareCardViewPage'
import { StandaloneCardShell } from './components/StandaloneCardShell'

/**
 * Top level: the story home at `/`, and every UI concept mounted under
 * its own base path. See CLAUDE.md for how to add a new concept.
 */
/**
 * After a change of screen, a keyboard or screen-reader user whose focus was on the link that led here (now gone)
 * would be left at the top of the document: give the focus to the new screen instead (WCAG 2.4.3). A screen that
 * already took the focus itself (a sheet, a dialog) keeps it. The first load is left alone.
 */
function useFocusOnNavigate() {
  const { pathname } = useLocation()
  // the screen the focus was last placed for: the first load (and StrictMode's second run of the effect) is not a change
  const shown = useRef(pathname)
  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    const id = requestAnimationFrame(() => {
      const active = document.activeElement
      if (active && active !== document.body && active.isConnected) return
      focusMain()
    })
    return () => cancelAnimationFrame(id)
  }, [pathname])
}

/** /story/trail → /trail: the parent's pages lived under /story before they moved to the root */
function WithoutStory() {
  const { pathname, search, state } = useLocation()
  return <Navigate to={{ pathname: pathname.replace(/^\/story/, '') || '/', search }} state={state} replace />
}

/** The accessibility statement link in the accessibility menu, in the menu's languages. */
const STATEMENT_LINK_LABEL = { he: 'הצהרת נגישות (PDF)', en: 'Accessibility statement (PDF)' } as const

export default function App() {
  useHistoryTrail()
  useDocumentTitle()
  useFocusOnNavigate()
  // the page's language and direction follow the language on the screen (a screen reader reads Russian as Russian)
  const { lang, dir, t } = useI18n()
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    // the accessibility menu in the same language (it keeps the visitor's settings). It has Hebrew and English
    // texts only, so Russian shows the English ones. The statement is a PDF behind a Drive address (main.tsx),
    // which the widget cannot tell is a PDF: the link's label says so.
    const menuLang = lang === 'he' ? 'he' : 'en'
    MashlomA11y.setLang(menuLang, { statement: STATEMENT_LINK_LABEL[menuLang] })
  }, [lang, dir])
  return (
    <>
    {/* the first thing on every page (WCAG 2.4.1), seen only when focused. It moves the focus in code: an
        href of "#main" would replace the hash route */}
    <a
      href="#main"
      className="app-skip-link"
      onClick={(e) => {
        e.preventDefault()
        focusMain()
      }}
    >
      {t('ui.shell.skipToContent')}
    </a>
    <KeysOverlay />
    {/* «קשה לנו כרגע» in the bottom right corner of every screen */}
    <CornerHardNow />
    <Routes>
      {/* the old addresses under /story (links, printed QR codes) lead to the same page without it */}
      <Route path="/story/*" element={<WithoutStory />} />

      {/* Reachable before picking a concept — per Rotem's feedback (issue #8):
          the care card should be visible on the home screen, not buried
          inside a concept. Shares the same `care-card` localStorage key as
          every concept's own card screen. */}
      <Route
        path="/card"
        element={
          <StandaloneCardShell>
            <CareCardPage />
          </StandaloneCardShell>
        }
      />
      <Route
        path="/card/view"
        element={
          <StandaloneCardShell>
            <CareCardViewPage />
          </StandaloneCardShell>
        }
      />

      <Route
        path="/talk/*"
        element={
          <ConceptBase base="/talk">
            <TalkConcept />
          </ConceptBase>
        }
      />

      <Route
        path="/quest/*"
        element={
          <ConceptBase base="/quest">
            <QuestConcept />
          </ConceptBase>
        }
      />

      <Route
        path="/book/*"
        element={
          <ConceptBase base="/book">
            <BookConcept />
          </ConceptBase>
        }
      />

      {/* the parent's home and its pages are at the app's root (#/, #/trail…); the other concepts above take their own bases first */}
      <Route
        path="/*"
        element={
          <ConceptBase base="">
            <StoryConcept />
          </ConceptBase>
        }
      />
    </Routes>
    </>
  )
}
